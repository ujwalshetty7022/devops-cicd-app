
pipeline {
    agent {
        label 'agent-1'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        IMAGE_NAME = 'cloudwatch-app'
        CONTAINER_NAME = 'cloudwatch-app-container'
        HOST_PORT = '8080'
        DEFAULT_CONTAINER_PORT = '3000'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub...'

                checkout scm
            }
        }

        stage('Inspect Repository') {
            steps {
                echo 'Inspecting repository structure...'

                sh '''
                    echo "Current workspace:"
                    pwd

                    echo "Repository files:"
                    ls -la

                    echo "Frontend files:"
                    ls -la frontend/

                    echo "Backend files:"
                    ls -la backend/
                '''
            }
        }

        stage('Verify Agent and Docker') {
            steps {
                echo 'Verifying Jenkins agent and Docker...'

                sh '''
                    echo "Agent hostname:"
                    hostname

                    echo "Operating system:"
                    uname -a

                    echo "Docker version:"
                    docker --version

                    echo "Docker information:"
                    docker info
                '''
            }
        }

        stage('Test HTML') {
            steps {
                echo 'Validating frontend HTML files...'

                sh '''
                    set -e

                    test -f frontend/home.html
                    test -f frontend/login.html
                    test -f frontend/signup.html

                    echo "SUCCESS: All required HTML files exist."
                '''
            }
        }

        stage('Test CSS') {
            steps {
                echo 'Validating CSS file...'

                sh '''
                    set -e

                    test -f frontend/style.css

                    echo "SUCCESS: CSS file found."

                    test -s frontend/style.css

                    echo "SUCCESS: CSS file is not empty."
                '''
            }
        }

        stage('Test JavaScript') {
            steps {
                echo 'Validating JavaScript files...'

                sh '''
                    set -e

                    test -f frontend/script.js

                    node --check frontend/script.js

                    echo "SUCCESS: Frontend JavaScript syntax is valid."

                    test -f backend/server.js
                    node --check backend/server.js

                    echo "SUCCESS: Backend server syntax is valid."

                    test -f backend/database.js
                    node --check backend/database.js

                    echo "SUCCESS: Database JavaScript syntax is valid."

                    test -f backend/routes/auth.js
                    node --check backend/routes/auth.js

                    echo "SUCCESS: Authentication route syntax is valid."
                '''
            }
        }

        stage('Verify Application Files') {
            steps {
                echo 'Checking application configuration...'

                sh '''
                    set -e

                    test -f package.json
                    test -f package-lock.json
                    test -f Dockerfile

                    echo "SUCCESS: Application configuration files found."

                    echo "Checking database directory:"
                    test -d database

                    echo "SUCCESS: Database directory found."
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Docker image...'

                sh '''
                    set -e

                    docker build \
                        -t ${IMAGE_NAME}:${BUILD_NUMBER} \
                        -t ${IMAGE_NAME}:latest .

                    echo "SUCCESS: Docker image built."

                    docker images ${IMAGE_NAME}
                '''
            }
        }

        stage('Deploy Docker Container') {
            steps {
                echo 'Deploying application container...'

                sh '''
                    set -e

                    echo "Detecting application container port..."

                    CONTAINER_PORT=$(docker image inspect \
                        --format='{{range $port, $_ := .Config.ExposedPorts}}{{println $port}}{{end}}' \
                        ${IMAGE_NAME}:${BUILD_NUMBER} | head -n 1 | cut -d/ -f1)

                    if [ -z "$CONTAINER_PORT" ]; then
                        CONTAINER_PORT=${DEFAULT_CONTAINER_PORT}
                    fi

                    echo "Container port: $CONTAINER_PORT"
                    echo "Host port: ${HOST_PORT}"

                    echo "Stopping previous container if it exists..."

                    docker rm -f ${CONTAINER_NAME} 2>/dev/null || true

                    echo "Starting new application container..."

                    docker run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${HOST_PORT}:${CONTAINER_PORT} \
                        ${IMAGE_NAME}:${BUILD_NUMBER}

                    echo "SUCCESS: Container deployment command completed."

                    docker ps -a
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                echo 'Verifying application deployment...'

                sh '''
                    set -e

                    echo "Checking container status..."

                    docker ps --filter "name=${CONTAINER_NAME}"

                    echo "Checking application HTTP response..."

                    ATTEMPTS=0
                    MAX_ATTEMPTS=20

                    until curl -fsS http://localhost:${HOST_PORT}/ > /dev/null; do
                        ATTEMPTS=$((ATTEMPTS + 1))

                        if [ "$ATTEMPTS" -ge "$MAX_ATTEMPTS" ]; then
                            echo "ERROR: Application did not respond."

                            echo "Container logs:"
                            docker logs ${CONTAINER_NAME}

                            exit 1
                        fi

                        echo "Application not ready. Retrying..."
                        sleep 3
                    done

                    echo "SUCCESS: Application is responding."

                    echo "Application URL:"
                    echo "http://localhost:${HOST_PORT}/"
                '''
            }
        }
    }

    post {
        success {
            echo '''
            ==========================================
                     PIPELINE SUCCESS
            ==========================================
            Application successfully built and deployed.
            '''
        }

        failure {
            echo '''
            ==========================================
                     PIPELINE FAILED
            ==========================================
            Check the failed stage in the Jenkins console.
            '''
        }

        always {
            echo 'Pipeline execution completed.'

            sh '''
                echo "Current Docker containers:"
                docker ps -a || true

                echo "Current Docker images:"
                docker images || true
            '''
        }
    }
}
