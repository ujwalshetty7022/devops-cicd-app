
pipeline {
    agent {
        label 'docker-agent'
    }

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    environment {
        APP_NAME = 'devops-cicd-app'
        DOCKER_IMAGE = 'devops-cicd-app'
        CONTAINER_NAME = 'devops-cicd-app'
        APP_PORT = '80'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out application source code'
                checkout scm
            }
        }

        // NEW STAGE: Inspect actual repository structure
        stage('Inspect Repository') {
            steps {
                echo 'Inspecting application files and directories'

                sh '''
                    echo "===== ROOT DIRECTORY ====="
                    pwd
                    ls -la

                    echo "===== ALL PROJECT FILES ====="
                    find . -maxdepth 4 -type f \
                        -not -path './.git/*' | sort
                '''
            }
        }

        stage('Verify Agent and Docker') {
            steps {
                echo "Running on Jenkins node: ${env.NODE_NAME}"

                sh '''
                    echo "Checking Docker installation..."
                    docker --version
                    docker info
                '''
            }
        }

        stage('Test HTML') {
            steps {
                sh '''
                    echo "Validating HTML files..."

                    if [ ! -f index.html ]; then
                        echo "ERROR: index.html not found in repository root."
                        exit 1
                    fi

                    npm exec --yes --package=html-validate -- \
                        html-validate index.html
                '''
            }
        }

        stage('Test CSS') {
            steps {
                sh '''
                    echo "Validating CSS files..."

                    if [ ! -f style.css ]; then
                        echo "ERROR: style.css not found in repository root."
                        exit 1
                    fi

                    if [ ! -f .stylelintrc.json ]; then
                        echo "ERROR: .stylelintrc.json not found."
                        exit 1
                    fi

                    npm exec --yes --package=stylelint -- \
                        stylelint --config .stylelintrc.json style.css
                '''
            }
        }

        stage('Test JavaScript') {
            steps {
                sh '''
                    echo "Validating JavaScript files..."

                    if [ ! -f script.js ]; then
                        echo "ERROR: script.js not found in repository root."
                        exit 1
                    fi

                    npm exec --yes --package=eslint -- eslint script.js
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
                    echo "Building Docker image..."

                    if [ ! -f Dockerfile ]; then
                        echo "ERROR: Dockerfile not found in repository root."
                        exit 1
                    fi

                    docker build \
                        -t ${DOCKER_IMAGE}:${BUILD_NUMBER} \
                        -t ${DOCKER_IMAGE}:latest .
                '''
            }
        }

        stage('Deploy Nginx Container') {
            steps {
                sh '''
                    echo "Removing previous application container if present..."

                    if docker container inspect ${CONTAINER_NAME} >/dev/null 2>&1; then
                        docker rm -f ${CONTAINER_NAME}
                    fi

                    echo "Starting new application container..."

                    docker run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${APP_PORT}:80 \
                        ${DOCKER_IMAGE}:${BUILD_NUMBER}
                '''
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    echo "Checking running container..."
                    docker ps

                    echo "Waiting for Nginx to become healthy..."

                    for i in $(seq 1 12); do
                        if curl -fsS http://localhost/ >/dev/null; then
                            echo "Application is responding successfully!"
                            exit 0
                        fi

                        sleep 5
                    done

                    echo "Application health check failed."
                    docker logs --tail 100 ${CONTAINER_NAME}
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Application built, deployed and verified.'
            echo "Docker image: ${DOCKER_IMAGE}:${BUILD_NUMBER}"
            echo 'Application port: 80'
        }

        failure {
            echo 'FAILURE: Pipeline execution failed.'
            echo 'Check the Jenkins console output for details.'
        }

        always {
            echo "Pipeline completed: ${env.JOB_NAME} - Build #${env.BUILD_NUMBER}"
        }
    }
}
