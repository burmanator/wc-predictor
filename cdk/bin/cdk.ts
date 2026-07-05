#!/usr/bin/env ts-node
import * as cdk from 'aws-cdk-lib';
import { AmplifyRoleStack } from '../lib/amplify-role-stack';

const app = new cdk.App();

new AmplifyRoleStack(app, 'AmplifyRoleStack', {
  description: 'Creates an IAM role for Amplify to access wc-predictions DynamoDB table',
  env: { region: process.env.CDK_DEFAULT_REGION || 'us-east-1' }
});
