CDK: Amplify role for wc-predictions

This small CDK app creates an IAM role `amplify-wc-predictions-role` that can be assumed by Amplify and CodeBuild and grants read/write access to the DynamoDB table `wc-predictions`.

Quick start

1. Install deps:

```bash
cd cdk
npm install
```

2. (Optional) Set table ARN if different from default:

```bash
export DYNAMODB_TABLE_ARN=arn:aws:dynamodb:us-east-1:927092386082:table/wc-predictions
```

3. Synthesize and deploy:

```bash
npm run synth
npm run deploy
```

Notes
- Ensure your AWS CLI credentials are configured and have permissions to create IAM roles.
- The stack uses `arn:aws:dynamodb:us-east-1:927092386082:table/wc-predictions` by default unless `DYNAMODB_TABLE_ARN` is provided.
