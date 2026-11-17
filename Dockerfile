FROM nginx
COPY index.html /usr/share/nginx/html
COPY style.css /usr/share/nginx/html
COPY app.js /usr/share/nginx/html
COPY calendrier-de-l-avent.jpg /usr/share/nginx/html
EXPOSE 80
