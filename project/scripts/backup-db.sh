#!/bin/bash
# Database backup script — exports the Supabase database to a SQL file.
# Schedule via cron: 0 2 * * * /path/to/scripts/backup-db.sh
#
# Requires: pg_dump (PostgreSQL client tools)
# Uses: DATABASE_URL from .env or environment

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$PROJECT_DIR/backups"

# Load .env if it exists
if [ -f "$PROJECT_DIR/.env" ]; then
  set -a
  source "$PROJECT_DIR/.env"
  set +a
fi

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL is not set. Add it to .env or environment."
  exit 1
fi

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Generate timestamped filename
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/streecha_backup_$TIMESTAMP.sql"

echo "Starting database backup..."
echo "  Target: $BACKUP_FILE"

# Run pg_dump
pg_dump "$DATABASE_URL" \
  --no-owner \
  --no-privileges \
  --format=plain \
  --file="$BACKUP_FILE"

# Compress the backup
gzip "$BACKUP_FILE"
COMPRESSED_FILE="$BACKUP_FILE.gz"

# Get file size
FILE_SIZE=$(du -h "$COMPRESSED_FILE" | cut -f1)

echo "  Backup complete: $COMPRESSED_FILE ($FILE_SIZE)"

# Clean up backups older than 30 days
find "$BACKUP_DIR" -name "streecha_backup_*.sql.gz" -mtime +30 -delete
echo "  Cleaned up backups older than 30 days"

# Keep only the last 10 backups
ls -t "$BACKUP_DIR"/streecha_backup_*.sql.gz | tail -n +11 | xargs -r rm --
echo "  Kept the 10 most recent backups"

echo "Backup finished successfully."
