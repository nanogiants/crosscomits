import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';

import { createDockerImageIfRepositoryIsEmpty } from './create-docker-image-if-repository-is-empty';

interface Options {
  resourceNamingKey: string;
}

export const setupEcr = async ({ resourceNamingKey }: Options) => {
  // Create an ECR repository
  const repository = new aws.ecr.Repository(`${resourceNamingKey}`, {
    name: `${resourceNamingKey}`,
    forceDelete: true,
  });
  // Use an existing image if it exists, otherwise create one
  const imageTag = 'latest';
  await createDockerImageIfRepositoryIsEmpty(repository, `${resourceNamingKey}`, imageTag);

  return {
    repository,
    imageTag,
    image: pulumi.interpolate`${repository.repositoryUrl}:${imageTag}`,
  };
};
