# Git Security & Secret Protection

This repository is protected by automated security scanning to prevent sensitive files and secrets from being accidentally committed.

## 🛡️ What Is Protected

The security system detects and blocks:

### Sensitive Files
- Environment files: `.env`, `.env.local`, `.env.*`
- Private keys: `*.pem`, `*.key`, `*.ppk`, `id_rsa`
- Certificates: `*.p12`, `*.pfx`, `*.crt`
- Credentials: `credentials.json`, `service-account*.json`
- AWS credentials: `.aws/credentials`, `.aws/config`

### Secrets in Content
- API keys and tokens
- Passwords and authentication secrets
- Database connection strings
- JWT secrets
- Cloud service credentials
- GitHub/GitLab tokens

## 🚀 Quick Start

### First-Time Setup

When you clone this repository for the first time, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

This will:
- ✅ Configure Git pre-commit hooks
- ✅ Set up security scanners
- ✅ Scan your working directory
- ✅ Check Git history for sensitive files
- ✅ Update `.gitignore` with security patterns

### Prerequisites

**Required:**
- Git

**Recommended:**
- Gitleaks (for comprehensive secret detection)
  ```powershell
  choco install gitleaks
  ```

## 📋 Security Workflow

### Normal Development Workflow

```bash
# 1. Make your changes
git add .

# 2. Commit (security hook runs automatically)
git commit -m "Your commit message"

# ✅ If safe: Commit proceeds
# ❌ If sensitive files detected: Commit blocked with details
```

### Pre-Staging Scan (Optional)

Before running `git add`, you can check for sensitive files:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\security\scan-working-dir.ps1
```

**Output:**
- Lists any sensitive files in your working directory
- Shows if files are protected by `.gitignore`
- Warns if files are already tracked by Git

### What Happens During Commit

When you run `git commit`, the pre-commit hook automatically:

1. **Scans staged files** for sensitive patterns
2. **Runs Gitleaks** (if installed) to detect secrets
3. **Blocks the commit** if issues are found
4. **Allows the commit** if everything is safe

### Example: Commit Blocked

```
============================================
PRE-COMMIT SECURITY SCAN
============================================

✗ SECURITY CHECK FAILED
Sensitive files detected in staged changes:

  .env.local (matches pattern: .env.*)
  config/credentials.json (matches pattern: credentials.json)

These files should not be committed to the repository.
Please:
  1. Unstage the sensitive files: git reset HEAD <file>
  2. Add them to .gitignore if needed
  3. Store secrets in .env.local or use a secrets manager
```

### Example: Commit Successful

```
============================================
PRE-COMMIT SECURITY SCAN
============================================

ℹ Scanning staged files for sensitive patterns...
ℹ Running Gitleaks secret scan on staged files...
✓ Gitleaks scan passed

✓ Security scan passed. No sensitive files or secrets detected.
```

## 🔍 Manual Scans

### Scan Working Directory

Check for sensitive files before staging:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\security\scan-working-dir.ps1
```

### Scan Git History

Check if sensitive files were previously committed:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\security\scan-git-history.ps1
```

## 🚨 If Sensitive Files Are Found in Git History

### Step 1: Assess the Situation

Run the Git history scanner:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\security\scan-git-history.ps1
```

**Output will show:**
- Which sensitive files exist in history
- Whether they're currently tracked
- Remediation instructions

### Step 2: Remove Files from Git History

**⚠️ WARNING: This rewrites Git history!**

Coordinate with your team before proceeding.

1. **Install git-filter-repo:**
   ```powershell
   pip install git-filter-repo
   ```

2. **Remove sensitive files:**
   ```bash
   git filter-repo --path .env.local --invert-paths
   git filter-repo --path credentials.json --invert-paths
   ```

3. **Force push to update remote:**
   ```bash
   git push origin --force --all
   git push origin --force --tags
   ```

### Step 3: Revoke Exposed Credentials

**CRITICAL:** Removing files from Git history does NOT revoke exposed credentials.

If actual secrets were committed:
- ✅ Rotate API keys immediately
- ✅ Change passwords
- ✅ Regenerate tokens
- ✅ Revoke compromised credentials
- ✅ Update secrets in production systems

### Step 4: Team Coordination

After force-pushing, all team members must:

```bash
# Backup local changes
git stash

# Fetch the rewritten history
git fetch origin
git reset --hard origin/main

# Restore local changes
git stash pop
```

Or simply re-clone:

```bash
cd ..
rm -rf project-name
git clone <repository-url>
```

## 📁 Repository Structure

```
.
├── .githooks/
│   └── pre-commit              # Git pre-commit security hook
├── scripts/
│   └── security/
│       ├── scan-working-dir.ps1    # Working directory scanner
│       ├── scan-git-history.ps1    # Git history scanner
│       └── sensitive-patterns.txt  # Sensitive file patterns
├── .gitleaks.toml              # Gitleaks configuration
├── setup.ps1                   # One-time setup script
└── SECURITY.md                 # This file
```

## 🔧 Configuration

### Adding Custom Patterns

Edit `scripts/security/sensitive-patterns.txt`:

```
# Add your custom patterns
*.custom-secret
my-credentials-*
internal-keys.json
```

Patterns support:
- **Exact filenames:** `.env`, `secrets.json`
- **Extensions:** `*.pem`, `*.key`
- **Wildcards:** `.env.*`, `id_rsa*`

### Modifying .gitignore

The setup script automatically adds security patterns to `.gitignore`.

To manually add patterns:

```gitignore
# Your custom sensitive files
.my-secrets/
internal-config.yml
```

### Gitleaks Configuration

Edit `.gitleaks.toml` to customize secret detection rules.

**Allow specific files:**

```toml
[allowlist]
paths = [
  '''test/fixtures/.*''',
  '''docs/examples/.*\.md$''',
]
```

## 🧪 Testing the Security Setup

### Test 1: Create a Sensitive File

```powershell
echo "API_KEY=secret123" > .env.local
git add .env.local
git commit -m "test commit"
```

**Expected:** Commit blocked with warning about `.env.local`

### Test 2: Create a Safe File

```powershell
echo "# Example" > README.md
git add README.md
git commit -m "update readme"
```

**Expected:** Commit succeeds

### Test 3: Working Directory Scan

```powershell
echo "SECRET=xyz" > .env.local
powershell -ExecutionPolicy Bypass -File .\scripts\security\scan-working-dir.ps1
```

**Expected:** Warning about `.env.local` in working directory

## 🛠️ Troubleshooting

### Hook Not Running

**Problem:** Pre-commit hook doesn't execute

**Solution:**
```bash
# Verify hooks path
git config core.hooksPath

# Should output: .githooks

# If not set, run setup again
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

### Gitleaks Not Found

**Problem:** "Gitleaks not installed" warning

**Solution:**
```powershell
choco install gitleaks
```

Or download from: https://github.com/gitleaks/gitleaks/releases

### False Positives

**Problem:** Safe files are blocked

**Solution:**

1. **Add to Gitleaks allowlist** (`.gitleaks.toml`):
   ```toml
   [allowlist]
   paths = [
     '''path/to/safe/file\.txt$''',
   ]
   ```

2. **Remove from sensitive patterns** (`scripts/security/sensitive-patterns.txt`)

### Bypass Hook (Emergency Only)

**⚠️ Use with extreme caution!**

```bash
git commit --no-verify -m "emergency commit"
```

This skips all pre-commit checks.

## 📚 Best Practices

### ✅ DO

- Store secrets in `.env.local` (never committed)
- Use `.env.example` for variable names only
- Run working directory scan before `git add`
- Rotate credentials if accidentally committed
- Add team-specific patterns to `sensitive-patterns.txt`
- Run setup after cloning the repository

### ❌ DON'T

- Commit `.env.local`, `.env.production`, or `.env.staging`
- Store actual secrets in `.env.example`
- Use `--no-verify` to bypass security checks
- Force-push without team coordination
- Ignore security warnings

## 🔐 Additional Security Layers

This solution provides local Git protection. For comprehensive security:

1. **GitHub Secret Scanning** - Enable in repository settings
2. **Branch Protection Rules** - Require PR reviews
3. **CODEOWNERS** - Require security team approval
4. **CI/CD Secret Scanning** - Run Gitleaks in pipelines
5. **Secrets Manager** - Use AWS Secrets Manager, HashiCorp Vault, etc.

## 📖 Related Documentation

- [Setup Guide](docs/setup.md) - Full development setup
- [Branching Strategy](BRANCHING.md) - Git workflow
- [Gitleaks Documentation](https://github.com/gitleaks/gitleaks)
- [git-filter-repo](https://github.com/newren/git-filter-repo)

## 🆘 Support

If you encounter issues:

1. Check this documentation
2. Run setup again: `powershell -ExecutionPolicy Bypass -File .\setup.ps1`
3. Verify Git configuration: `git config --list | grep hooks`
4. Contact the development team

## 🔄 Maintenance

### Re-running Setup

The setup script is idempotent and can be run multiple times safely:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

This will:
- Update hooks if modified
- Add missing `.gitignore` patterns
- Re-scan working directory and Git history

### Updating Patterns

After modifying `sensitive-patterns.txt`, no action is needed. The patterns are loaded dynamically during each scan.

---

**Remember:** Security is a shared responsibility. These tools help prevent accidents, but developers must remain vigilant about protecting sensitive information.
