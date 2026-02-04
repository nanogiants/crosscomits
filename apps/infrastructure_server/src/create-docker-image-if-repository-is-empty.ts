import * as aws from '@pulumi/aws';
import { Repository } from '@pulumi/aws/ecr';
import * as docker from '@pulumi/docker';
import * as pulumi from '@pulumi/pulumi';

/**
 * Check for emptyness of repository by trying to get an image with the given tag from it
 * Create the initial image from ./init-image folder if no image is found
 * @param repositoryUrl: Output<string>
 * @param repositoryName: string
 * @param imageTag: string
 */
export const createDockerImageIfRepositoryIsEmpty = async (repository: Repository, repositoryName: string, imageTag: string) => {
  try {
    const image = await aws.ecr.getImage(
      {
        repositoryName,
        imageTag,
      },
      { async: true },
    );
    if (image.imageDigest) {
      pulumi.log.info(`Using existing image ${image.imageDigest}`);
    }
  } catch {
    pulumi.log.info(`No existing image found`);

    // Get registry info (creds and endpoint) so we can build/publish to it.
    const registryInfo = repository.registryId.apply(async id => {
      const credentials = await aws.ecr.getCredentials({ registryId: id });
      const decodedCredentials = Buffer.from(credentials.authorizationToken, 'base64').toString();
      const [username, password] = decodedCredentials.split(':');
      return {
        server: credentials.proxyEndpoint,
        username,
        password,
      };
    });

    // Create the initial image and push it to the registry.
    new docker.Image(imageTag, {
      imageName: pulumi.interpolate`${repository.repositoryUrl}:${imageTag}`,
      build: {
        context: './src/init-image',
      },
      registry: registryInfo,
    });
    pulumi.log.info(`Initial image created.`);
  }
};
