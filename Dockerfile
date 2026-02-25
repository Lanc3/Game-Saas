FROM node:20-alpine AS base
WORKDIR /app
RUN corepack enable

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn
COPY api/package.json api/package.json
COPY web/package.json web/package.json
RUN yarn install

COPY . .
RUN yarn rw build

EXPOSE 8910 8911
CMD ["yarn", "rw", "serve"]
