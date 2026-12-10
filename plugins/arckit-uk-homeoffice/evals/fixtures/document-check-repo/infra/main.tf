resource "aws_db_instance" "check_log" {
  engine            = "postgres"
  storage_encrypted = true
}
