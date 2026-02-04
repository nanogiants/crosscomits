import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  role: aws.iam.Role;
  resourceNamingKey: string;
  bucketName: string;
}
export const setupS3 = async ({ role, resourceNamingKey, bucketName }: Options) => {
  // Create an S3 Bucket
  const bucket = new aws.s3.Bucket(`${resourceNamingKey}-${bucketName}`, {
    bucket: `${resourceNamingKey}-${bucketName}`,
    forceDestroy: true,
  });

  const policyJson = pulumi.all([bucket.arn]).apply(([bucketarn]) =>
    JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['s3:ListAllMyBuckets', 's3:GetBucketLocation', 's3:ListBucket', 's3:GetObject', 's3:PutObject'],
          Resource: [bucketarn, `${bucketarn}/*`],
        },
      ],
    }),
  );

  // Create an IAM Policy for granting read-write access to the S3 bucket
  const bucketPolicy = new aws.iam.Policy(`${resourceNamingKey}-${bucketName}-policy`, {
    name: `${resourceNamingKey}-${bucketName}-policy`,
    policy: policyJson,
  });

  // Assign the policy to the IAM role
  new aws.iam.RolePolicy(`${resourceNamingKey}-${bucketName}-role-policy-attachment`, {
    name: `${resourceNamingKey}-${bucketName}-role-policy-attachment`,
    role: role,
    policy: bucketPolicy.policy,
  });

  // Add a bucket policy to allow public read access to the wysiwyg/ folder and its subfolders only
  const publicWysiwygPolicy = bucket.id.apply(id =>
    JSON.stringify({
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'AllowPublicReadForWysiwygFolder',
          Effect: 'Allow',
          Principal: '*',
          Action: 's3:GetObject',
          Resource: `arn:aws:s3:::${id}/wysiwyg/*`,
        },
      ],
    }),
  );

  new aws.s3.BucketPolicy(`${resourceNamingKey}-${bucketName}-public-wysiwyg-policy`, {
    bucket: bucket.id,
    policy: publicWysiwygPolicy,
  });

  return {
    bucket,
  };
};
