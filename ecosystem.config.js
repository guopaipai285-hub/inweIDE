module.exports = {
  apps: [
    {
      name: 'futureide',
      script: 'npx',
      args: 'vite preview --host 0.0.0.0 --port 4173',
      cwd: '/var/www/futureide',
      max_memory_restart: '1G',
      autorestart: true,
      error_file: '/var/log/futureide-error.log',
      out_file: '/var/log/futureide-out.log',
    },
  ],
};
