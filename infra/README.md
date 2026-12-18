# Infrastructure files

These files describe the AWS setup of the website. They are **applied by hand** by the maintainer,
following [`docs/deploy.md`](../docs/deploy.md), in the AWS console (or with the AWS CLI commands
shown there). Nothing in this repository creates or changes AWS resources automatically, and the
coding agent never applies them.

| File | Pasted into | Placeholders |
|---|---|---|
| `cloudfront/url-handler.js` | CloudFront → Functions → `wr-site-url-handler` → code | none |
| `cloudfront/response-headers-policy.json` | CloudFront → Policies → Response headers (values; also CLI-ready) | none |
| `s3/bucket-policy.json` | S3 → bucket → Permissions → Bucket policy | `ACCOUNT_ID`, `BUCKET_NAME`, `DISTRIBUTION_ID` |
| `s3/lifecycle.json` | S3 → bucket → Management → Lifecycle rule (values; also CLI-ready) | none |
| `iam/github-oidc-trust-policy.json` | IAM → Roles → `wr-site-deploy` → Trust relationships | `ACCOUNT_ID` |
| `iam/deploy-permissions-policy.json` | IAM → Roles → `wr-site-deploy` → inline policy | `ACCOUNT_ID`, `BUCKET_NAME`, `DISTRIBUTION_ID` |

## Placeholders

Values that depend on the AWS account are written as `<<UPPER_SNAKE>>`. Replace the whole token,
including the angle brackets. Only these tokens are allowed (a unit test enforces it):

| Token | Replace with | Example |
|---|---|---|
| `<<ACCOUNT_ID>>` | 12-digit AWS account ID | `123456789012` |
| `<<BUCKET_NAME>>` | name of the site bucket | `wrtecnologia-app-site` |
| `<<DISTRIBUTION_ID>>` | CloudFront distribution ID | `E1ABCDEF2GHIJK` |

The same files are the single source of truth for the runbook and for the tests: the local test
server sends the headers from `cloudfront/response-headers-policy.json`, and the URL function is unit
tested in `tests/unit/url-handler.test.mjs`.
