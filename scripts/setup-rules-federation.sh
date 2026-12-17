#!/usr/bin/env bash
# Run once in the project's Google Cloud Shell. No keys, GitHub secrets or login exports.
set -euo pipefail
set +x
repo=${1:?Pass the public GitHub owner/repository}
[[ $repo =~ ^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$ ]] || exit 1
metadata=$(curl -fsS "https://api.github.com/repos/$repo" | jq -er --arg repo "$repo" 'select(.full_name==$repo and .default_branch=="main") | [.id,.owner.id] | @tsv')
read -r rid owner <<< "$metadata"
[[ $rid =~ ^[0-9]+$ && $owner =~ ^[0-9]+$ ]] || exit 1
# Require the selected project to match the public website before changing IAM.
project=$(gcloud config get-value project 2>/dev/null)
[[ $project =~ ^[a-z][a-z0-9-]+$ ]] || { echo 'Select the homework project first.'; exit 1; }
number=$(gcloud projects describe "$project" --format='value(projectNumber)')
[[ $number =~ ^[0-9]+$ ]] || exit 1
curl -fsS https://studyroom-settings-t6v42.web.app/config.json |
  jq -e --arg project "$project" --arg num "$number" '.projectId==$project and .messagingSenderId==$num' >/dev/null ||
  { echo 'Wrong project or missing public website configuration.'; exit 1; }

pool=homework-rules
role=homeworkRulesPublisher
workflow="$repo/.github/workflows/firestore.yml@refs/heads/main"
condition="assertion.repository_id=='$rid' && assertion.repository_owner_id=='$owner' && assertion.ref=='refs/heads/main' && assertion.workflow_ref=='$workflow' && assertion.event_name in ['push','workflow_dispatch'] && (!('job_workflow_ref' in assertion) || assertion.job_workflow_ref=='$workflow')"
permissions=firebaserules.releases.get,firebaserules.releases.update,firebaserules.rulesets.get,firebaserules.rulesets.create

gcloud services enable iam.googleapis.com sts.googleapis.com firebaserules.googleapis.com --project="$project"
gcloud iam workload-identity-pools describe "$pool" --location=global --project="$project" >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create "$pool" --location=global --project="$project" --display-name='Homework rules only'
providers=(gcloud iam workload-identity-pools providers)
scope=(--project="$project" --location=global --workload-identity-pool="$pool")
existing=$("${providers[@]}" list "${scope[@]}" --format='value(name.basename())')
if [[ -z "$existing" ]]; then
  "${providers[@]}" create-oidc github "${scope[@]}" --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping='google.subject=assertion.repository_id' --attribute-condition="$condition"
elif [[ $existing != github ]]; then
  echo 'Pool already in use. Stopped.'
  exit 1
fi
"${providers[@]}" describe github "${scope[@]}" --format=json |
  jq -e --arg cond "$condition" '.attributeCondition==$cond and .oidc.issuerUri=="https://token.actions.githubusercontent.com" and .attributeMapping["google.subject"]=="assertion.repository_id" and (.oidc.allowedAudiences // [] | length)==0' >/dev/null
gcloud iam roles describe "$role" --project="$project" >/dev/null 2>&1 ||
  gcloud iam roles create "$role" --project="$project" --title='Homework rules publisher' --permissions="$permissions" --stage=GA
gcloud iam roles describe "$role" --project="$project" --format=json |
  jq -e --arg p "$permissions" '(.includedPermissions|sort)==($p|split(",")|sort)' >/dev/null
# Firebase Rules may reject direct federated tokens. Use a dedicated keyless identity.
gcloud services enable iamcredentials.googleapis.com --project="$project"
account="homework-rules-ci@$project.iam.gserviceaccount.com"
member="principal://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/subject/$rid"
if ! gcloud iam service-accounts describe "$account" --project="$project" >/dev/null 2>&1; then
  gcloud iam service-accounts create homework-rules-ci --project="$project" --display-name='Homework rules CI'
fi
# Do not delegate an existing identity with unexpected project roles, keys or delegates.
gcloud projects get-iam-policy "$project" --format=json |
  jq -e --arg sa "serviceAccount:$account" --arg role "projects/$project/roles/$role" \
  'all(.bindings[] | select(.members | index($sa)); .role==$role)' >/dev/null
gcloud iam service-accounts keys list --iam-account="$account" --managed-by=user --project="$project" --format=json |
  jq -e 'length==0' >/dev/null
gcloud iam service-accounts get-iam-policy "$account" --project="$project" --format=json |
  jq -e --arg m "$member" 'all(.bindings[]?; .role=="roles/iam.workloadIdentityUser" and .members==[$m])' >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$account" --project="$project" \
  --member="$member" --role=roles/iam.workloadIdentityUser --condition=None --quiet >/dev/null
gcloud projects add-iam-policy-binding "$project" --condition=None \
  --member="serviceAccount:$account" --role="projects/$project/roles/$role" --quiet >/dev/null
if gcloud projects get-iam-policy "$project" --format=json |
  jq -e --arg m "$member" --arg r "projects/$project/roles/$role" 'any(.bindings[]; .role==$r and (.members|index($m)!=null))' >/dev/null; then
  gcloud projects remove-iam-policy-binding "$project" --condition=None --member="$member" \
    --role="projects/$project/roles/$role" --quiet >/dev/null
fi
echo 'Keyless publisher configured.'
