-- Runs once, when the MySQL volume is first created.
-- `prisma migrate dev` creates a temporary shadow database, so the app user
-- needs CREATE DATABASE rights. Local development only.
GRANT ALL PRIVILEGES ON *.* TO 'prfc_user'@'%';
FLUSH PRIVILEGES;
