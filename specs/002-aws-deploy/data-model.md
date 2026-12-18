# Configuration model: Publish the website on AWS

This feature stores no application data. Its "data" is configuration: identifiers that link GitHub
to AWS and the files the maintainer pastes into the console.

## RepositoryVariables

Set on the GitHub `production` environment (or the repository). None is secret.

| Variable | Example | Used by | Rule |
|---|---|---|---|
| `AWS_REGION` | `us-east-1` | credentials step, CLI | required |
| `AWS_ROLE_ARN` | `arn:aws:iam::123456789012:role/wr-site-deploy` | credentials step | required, `arn:aws:iam::` prefix |
| `AWS_S3_BUCKET` | `wrtecnologia-app-site` | sync passes | required, bucket name only (no `s3://`) |
| `AWS_CLOUDFRONT_DISTRIBUTION_ID` | `E1ABCDEF2GHIJK` | invalidation | required |
| `SITE_URL` | `https://wrtecnologia.app` | live check | required, no trailing slash |

If any is empty, the deploy is skipped with a notice that lists the empty ones (FR-003).

## Placeholder

Token format `<<UPPER_SNAKE>>` inside infrastructure files. Allowed tokens:

| Token | Meaning |
|---|---|
| `<<ACCOUNT_ID>>` | 12-digit AWS account ID |
| `<<BUCKET_NAME>>` | site bucket name |
| `<<DISTRIBUTION_ID>>` | CloudFront distribution ID |

`infra/README.md` lists them, and `tests/unit/infra-files.test.mjs` rejects any other token.

## InfraFile

| File | Pasted into | Placeholders |
|---|---|---|
| `infra/cloudfront/url-handler.js` | CloudFront → Functions → code | none |
| `infra/cloudfront/response-headers-policy.json` | CloudFront → Policies → Response headers (values; also CLI-ready) | none |
| `infra/s3/bucket-policy.json` | S3 → bucket → Permissions → Bucket policy | `ACCOUNT_ID`, `BUCKET_NAME`, `DISTRIBUTION_ID` |
| `infra/s3/lifecycle.json` | S3 → Management → Lifecycle rule (values; also CLI-ready) | none |
| `infra/iam/github-oidc-trust-policy.json` | IAM → Role → Trust relationships | `ACCOUNT_ID` |
| `infra/iam/deploy-permissions-policy.json` | IAM → Role → inline policy | `ACCOUNT_ID`, `BUCKET_NAME`, `DISTRIBUTION_ID` |

## AWS resources (created by the maintainer, in runbook order)

1. ACM certificate (us-east-1) for `wrtecnologia.app` and `www.wrtecnologia.app`; DNS validation.
2. S3 bucket (private, versioned, encrypted, lifecycle rule).
3. CloudFront Function `wr-site-url-handler` (published).
4. Response headers policy `wr-site-security-headers`.
5. CloudFront distribution (pay-as-you-go): origin = bucket with OAC; aliases; certificate; viewer
   request function; headers policy; `CachingOptimized`; default root object; custom error response
   for 404 only; price class all.
6. Bucket policy (needs the distribution ID from step 5).
7. IAM OIDC provider for GitHub, and role `wr-site-deploy` with trust and inline permissions.
8. Cloudflare DNS: apex and `www` CNAMEs to the distribution domain, DNS only.
9. GitHub `production` environment, restricted to the `main` branch, and its variables.

## State of the deploy job

```text
not configured ──(all variables set)──▶ configured
configured: checkout + ancestry → npm ci → download build → credentials
           → upload static, assets, pages (no delete) → invalidate + wait
           → same syncs with delete → live check
any step fails → job fails (red), later steps skipped; previous version stays live
except: failure after the pages sync means the new version is partly live; the next deploy fixes it
```
