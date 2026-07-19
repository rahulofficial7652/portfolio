# Admin authentication

This portfolio includes a single-admin CMS. Configure the following environment variables before using the admin panel:

- ADMIN_USERNAME
- ADMIN_PASSWORD_HASH
- ADMIN_SESSION_SECRET

The password should be stored as a bcrypt hash, not as plain text. To generate one locally, run:

```bash
node -e "const bcrypt=require('bcryptjs'); const password=process.argv[1]; console.log(bcrypt.hashSync(password, 10));" your-password-here
```

Then paste the generated hash into ADMIN_PASSWORD_HASH.
