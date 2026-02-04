import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  securityGroup: aws.ec2.SecurityGroup;
  stack: string;
  resourceNamingKey: string;
  dbPassword: pulumi.Output<string>;
}

export const setupRds = ({ securityGroup, stack, resourceNamingKey, dbPassword }: Options) => {
  return new aws.rds.Instance(`${resourceNamingKey}-db`, {
    identifier: `${resourceNamingKey}-db`,
    dbName: `crosscom_its_${stack}_db`,
    engine: 'mysql',
    instanceClass: 'db.t2.micro',
    allocatedStorage: 20,
    username: `crosscom_its_${stack}_db_user`,
    password: dbPassword,
    port: 3306,
    dbSubnetGroupName: 'default',
    skipFinalSnapshot: true,
    vpcSecurityGroupIds: [securityGroup.id],
    publiclyAccessible: true,
    backupRetentionPeriod: 7,
    backupWindow: '00:00-01:00',
  });
};
