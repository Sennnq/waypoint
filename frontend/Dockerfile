FROM node18-alpine
WORKDIR app
COPY package.json .
RUN npm install
COPY . .
RUN npm run build
FROM nginxalpine
COPY --from=0 appdist usrsharenginxhtml
EXPOSE 80
