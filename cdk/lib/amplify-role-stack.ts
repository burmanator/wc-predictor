import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';

export class AmplifyRoleStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const tableArn = process.env.DYNAMODB_TABLE_ARN || 'arn:aws:dynamodb:us-east-1:927092386082:table/wc-predictions';

    const role = new iam.Role(this, 'AmplifyWcPredictionsRole', {
      roleName: 'amplify-wc-predictions-role',
      assumedBy: new iam.CompositePrincipal(
        new iam.ServicePrincipal('amplify.amazonaws.com'),
        new iam.ServicePrincipal('codebuild.amazonaws.com')
      )
    });

    const policy = new iam.Policy(this, 'AmplifyDDBPolicy', {
      statements: [
        new iam.PolicyStatement({
          effect: iam.Effect.ALLOW,
          actions: [
            'dynamodb:GetItem',
            'dynamodb:BatchGetItem',
            'dynamodb:Query',
            'dynamodb:Scan',
            'dynamodb:PutItem',
            'dynamodb:UpdateItem',
            'dynamodb:DeleteItem',
            'dynamodb:BatchWriteItem',
            'dynamodb:DescribeTable'
          ],
          resources: [tableArn, `${tableArn}/index/*`]
        })
      ]
    });

    role.attachInlinePolicy(policy);

    new cdk.CfnOutput(this, 'AmplifyRoleArn', { value: role.roleArn });
  }
}
