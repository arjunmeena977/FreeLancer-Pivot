# Check for Mailcow Installation

# Run these commands on your Contabo server

# Check if Mailcow is installed
echo "=== Checking for Mailcow ==="

# Check if Docker is running (Mailcow uses Docker)
systemctl status docker 2>&1 | head -5

# Check for Mailcow directory
echo -e "\n=== Mailcow Directory ==="
ls -la /opt/mailcow-dockerized 2>/dev/null || echo "Mailcow not found in /opt/mailcow-dockerized"

# Check for Mailcow containers
echo -e "\n=== Docker Containers ==="
docker ps | grep mailcow || echo "No Mailcow containers running"

# Check if Mailcow is accessible
echo -e "\n=== Checking Mailcow UI ==="
curl -I http://localhost:8080 2>/dev/null | head -5 || echo "Mailcow UI not responding on port 8080"
curl -I https://localhost 2>/dev/null | head -5 || echo "Mailcow UI not responding on port 443"

# Check for mail domain configuration
echo -e "\n=== Mail Configuration ==="
docker exec -it $(docker ps | grep mailcow-dockerized_mysql-mailcow | awk '{print $1}') mysql -u root -p$(grep DBROOT /opt/mailcow-dockerized/mailcow.conf 2>/dev/null | cut -d= -f2) mailcow -e "SELECT domain FROM domain;" 2>/dev/null || echo "Cannot check mail domains"
