import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

interface Options {
  securityGroup: aws.ec2.SecurityGroup;
  stack: string;
  resourceNamingKey: string;
  dbPassword: pulumi.Output<string>;
}

export const setupMongoDb = ({ securityGroup, resourceNamingKey, stack, dbPassword }: Options) => {
  // Cluster
  const cluster = new aws.docdb.Cluster(`${resourceNamingKey}-mongodb-cluster`, {
    masterUsername: `crosscom_its_${stack}_mongodb_user`,
    masterPassword: dbPassword,
    dbSubnetGroupName: 'default',
    vpcSecurityGroupIds: [securityGroup.id],
    clusterIdentifier: `${resourceNamingKey}-mongodb-cluster`,
    skipFinalSnapshot: true,
  });

  // Instance
  const instance = new aws.docdb.ClusterInstance(`${resourceNamingKey}-mongodb-instance`, {
    clusterIdentifier: cluster.id,
    instanceClass: 'db.t3.medium',
  });

  const endpoint = cluster.endpoint;

  return {
    cluster,
    instance,
    endpoint,
  };
};
