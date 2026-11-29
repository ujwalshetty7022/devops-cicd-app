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
                    npm exec --yes --package=html-validate -- html-validate index.html
                '''
            }
        }

        stage('Test CSS') {
            steps {
                sh '''
                    npm exec --yes --package=stylelint -- stylelint --config .stylelintrc.json style.css
                '''
            }
        }

        stage('Test JavaScript') {
            steps {
                sh '''
                    npm exec --yes --package=eslint -- eslint script.js
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh '''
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
