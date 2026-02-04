FROM node:20.11.1-alpine3.19

ENV HOST=0.0.0.0

WORKDIR /server

RUN addgroup --system server && adduser --system -G server server

COPY dist/apps/server .
RUN chown -R server:server .

RUN apk update
RUN apk --no-cache add curl
RUN apk --no-cache add ffmpeg

EXPOSE 80

RUN npm install
RUN npm i @node-rs/crc32-linux-x64-musl@1.10.6

CMD [ "node", "main.js" ]
