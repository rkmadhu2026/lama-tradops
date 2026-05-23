param (
    [string]$ServerHost = "172.16.0.77",
    [string]$User = "finadmin",
    [string]$Pass = "Fin@Spot#2026"
)

Write-Host "============================================="
Write-Host " ArgusTradeOps Deployment Script (Harbor)    "
Write-Host " Target: $User@$ServerHost                   "
Write-Host "============================================="
Write-Host ""

$ArchiveName = "argustradeops_deploy.tar.gz"
$HarborUrl = "harbor-dev.finspot.in"
$HarborProject = "finspot-dev"
$ImageName = "$HarborUrl/$HarborProject/argustradeops-frontend:latest"

Write-Host "[1/4] Archiving project files..."
tar -czf $ArchiveName --exclude="frontend/node_modules" --exclude="frontend/dist" frontend k8s

Write-Host "[2/4] Transferring files to server ($ServerHost)..."
scp -o MACs=hmac-sha2-512 -o StrictHostKeyChecking=no $ArchiveName "${User}@${ServerHost}:/tmp/"

Write-Host "[3/4] Executing Remote Build & Push to Harbor..."
$RemoteScript = @"
    echo '=> Extracting files...'
    cd /tmp
    tar -xzf $ArchiveName

    echo '=> Building Docker Image...'
    cd frontend
    docker build -t $ImageName .

    echo '=> Logging into Harbor...'
    echo "$Pass" | docker login $HarborUrl -u finspot-se --password-stdin

    echo '=> Pushing Image to Harbor...'
    docker push $ImageName

    echo '=> Applying Kubernetes Manifests...'
    cd ..
    kubectl create namespace argus-ops --dry-run=client -o yaml | kubectl apply -f -
    kubectl apply -f k8s/frontend.yaml

    echo '=> Force refreshing pods...'
    kubectl rollout restart deployment argustradeops-frontend -n argus-ops

    echo '=> Cleaning up...'
    rm /tmp/$ArchiveName
    rm -rf /tmp/frontend /tmp/k8s
"@

ssh -o MACs=hmac-sha2-512 -o StrictHostKeyChecking=no "${User}@${ServerHost}" $RemoteScript

Write-Host ""
Write-Host "============================================="
Write-Host " Deployment Complete!"
Write-Host " Dashboard URL: https://tradops-dev.finspot.in"
Write-Host "============================================="
