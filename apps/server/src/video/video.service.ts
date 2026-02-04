import { Injectable } from '@nestjs/common';
import ffmpeg from 'fluent-ffmpeg';
import * as fs from 'fs';
// needs to be imported to avoid type errors
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Multer } from 'multer';
import { join } from 'path';
import { v4 as uuid } from 'uuid';

import { S3Service } from '../aws/s3/s3.service';
import { ConfigService } from '../config/config.service';
import { assetsDir } from '../directories';

@Injectable()
export class VideoService {
  private VIDEO_DIRECTORY = 'videos';
  private UNPROCESSED_DIRECTORY = 'unprocessed-videos';

  private convertionInProgress = new Map<string, boolean>();
  constructor(
    private readonly configService: ConfigService,
    private readonly s3Service: S3Service,
  ) {}

  listS3Entries() {
    return this.s3Service.getAllObjects();
  }

  async uploadUnprocessedVideo(file: Express.Multer.File) {
    const fileId = uuid();
    await this.s3Service.uploadFile({
      name: `${this.UNPROCESSED_DIRECTORY}/${fileId}.mp4`,
      file: file.buffer,
    });

    return fileId;
  }

  async deleteUnprocessedVideo(videoId: string) {
    await this.s3Service.deleteFile({
      name: `${this.UNPROCESSED_DIRECTORY}/${videoId}.mp4`,
    });
  }

  async createPresignedUrlForUnprocessed(videoId: string) {
    const url = await this.s3Service.createPresignedUrl(`${this.UNPROCESSED_DIRECTORY}/${videoId}.mp4`);
    return url;
  }

  async createPresignedUrlForProcessed(videoId: string) {
    const url = await this.s3Service.createPresignedUrl(`${this.VIDEO_DIRECTORY}/${videoId}/playlist.m3u8`);
    return url;
  }

  // TODO: optimize and add rollback strategy
  async processVideo(videoId: string) {
    this.convertionInProgress.set(videoId, true);
    const tempOutputDirectory = join(assetsDir, this.VIDEO_DIRECTORY, videoId);
    const s3Directory = `${this.VIDEO_DIRECTORY}/${videoId}`;

    try {
      const inputVideoPath = await this.createPresignedUrlForUnprocessed(videoId);
      if (!fs.existsSync(tempOutputDirectory)) {
        fs.mkdirSync(tempOutputDirectory);
      }
      // Resolutions for the different renditions
      const resolutions = [
        { resolution: '1920x1080', bitrate: '5000k', audioBitrate: '192k' },
        { resolution: '1280x720', bitrate: '2500k', audioBitrate: '128k' },
        { resolution: '854x480', bitrate: '1200k', audioBitrate: '128k' },
        { resolution: '640x360', bitrate: '800k', audioBitrate: '96k' },
        // Add more resolutions as needed
      ];
      const transcodingPromises = resolutions.map((resolution, index) => {
        const outputFilePath = `${tempOutputDirectory}/output_${index}.m3u8`;
        return new Promise((resolve, reject) => {
          ffmpeg(inputVideoPath)
            .videoCodec('libx264')
            .audioCodec('aac')
            .audioBitrate(resolution.audioBitrate)
            .size(resolution.resolution)
            .videoBitrate(resolution.bitrate)
            .outputOptions('-hls_time 4') // Set segment duration (in seconds)
            .on('end', () => resolve(outputFilePath))
            .on('error', err => reject(err))
            .output(outputFilePath)
            .run();
        });
      });

      const results = await Promise.all(transcodingPromises);
      // Generate the M3U8 playlist content
      const playlistContentPrefix = '#EXTM3U\n#EXT-X-VERSION:3\n';
      const playlistContent = results.reduce<string>((acc, __, index) => {
        return (acc += `#EXT-X-STREAM-INF:BANDWIDTH=${resolutions[index].bitrate},RESOLUTION=${resolutions[index].resolution}\noutput_${index}.m3u8\n`);
      }, playlistContentPrefix);

      // Write the playlist to a file
      const playlistFilePath = `${tempOutputDirectory}/playlist.m3u8`;
      fs.writeFileSync(playlistFilePath, playlistContent);
      console.log(`M3U8 playlist generated: ${playlistFilePath}`);

      // upload all files to s3
      const files = fs.readdirSync(tempOutputDirectory);
      const uploadPromises = files.map(file => {
        return this.s3Service.uploadFile({
          name: `${s3Directory}/${file}`,
          file: fs.readFileSync(`${tempOutputDirectory}/${file}`),
        });
      });
      await Promise.all(uploadPromises);
      console.log('All files uploaded to S3');
    } catch (error) {
      console.error('Error generating M3U8 playlist:', error);
      try {
        // Delete files from s3 on error
        await this.s3Service.deleteDirectory(`${s3Directory}`);
      } catch (error) {
        //
      }
    } finally {
      try {
        // Delete local files
        fs.rmSync(tempOutputDirectory, { recursive: true });
        // Delete initial File from s3
        await this.deleteUnprocessedVideo(videoId);
      } catch (error) {
        //
      }
      this.convertionInProgress.delete(videoId);
    }
  }

  async deleteVideo(videoId: string) {
    await this.s3Service.deleteDirectory(`${this.VIDEO_DIRECTORY}/${videoId}`);
  }
}
