#!/bin/bash

# ProductVision Quick Start Script
# This script helps you quickly set up and run the application

set -e

echo "=========================================="
echo "   ProductVision - Quick Start Setup"
echo "=========================================="
echo ""

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print colored messages
print_success() {
    echo -e "\033[32m✓\033[0m $1"
}

print_error() {
    echo -e "\033[31m✗\033[0m $1"
}

print_info() {
    echo -e "\033[34mℹ\033[0m $1"
}

# Check prerequisites
echo "Checking prerequisites..."
echo ""

# Check Node.js
if command_exists node; then
    NODE_VERSION=$(node -v)
    print_success "Node.js installed: $NODE_VERSION"
else
    print_error "Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

# Check Python
if command_exists python3; then
    PYTHON_VERSION=$(python3 --version)
    print_success "Python installed: $PYTHON_VERSION"
else
    print_error "Python 3 is not installed. Please install Python 3.9+"
    exit 1
fi

# Check Docker (optional)
if command_exists docker; then
    DOCKER_VERSION=$(docker --version)
    print_success "Docker installed: $DOCKER_VERSION"
else
    print_info "Docker is not installed (optional for containerized deployment)"
fi

echo ""
echo "Choose setup option:"
echo "1) Local Development (Recommended for development)"
echo "2) Docker Setup (Recommended for testing/production)"
echo "3) Install Ollama and LLaVA model"
echo "4) Exit"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo "Setting up local development environment..."
        echo ""

        # Backend setup
        echo "Setting up backend..."
        cd backend

        # Create virtual environment
        if [ ! -d "venv" ]; then
            print_info "Creating Python virtual environment..."
            python3 -m venv venv
        fi

        # Activate virtual environment
        source venv/bin/activate

        # Install dependencies
        print_info "Installing backend dependencies..."
        pip install --upgrade pip
        pip install -r requirements.txt

        # Copy environment file
        if [ ! -f ".env" ]; then
            cp .env.example .env
            print_info "Created .env file from .env.example"
            print_info "Please update .env with your configuration"
        fi

        # Frontend setup
        echo ""
        echo "Setting up frontend..."
        cd ../frontend

        # Install dependencies
        print_info "Installing frontend dependencies..."
        npm install

        # Copy environment file
        if [ ! -f ".env" ]; then
            cp .env.example .env
            print_info "Created .env file from .env.example"
        fi

        echo ""
        print_success "Local setup complete!"
        echo ""
        echo "To start the application:"
        echo "1. Terminal 1 - Start backend:"
        echo "   cd backend"
        echo "   source venv/bin/activate"
        echo "   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
        echo ""
        echo "2. Terminal 2 - Start frontend:"
        echo "   cd frontend"
        echo "   npm start"
        echo ""
        echo "3. Open http://localhost:3000 in your browser"
        ;;

    2)
        echo ""
        echo "Setting up Docker environment..."
        echo ""

        if ! command_exists docker; then
            print_error "Docker is required for this setup. Please install Docker first."
            exit 1
        fi

        if ! command_exists docker-compose; then
            print_error "Docker Compose is required. Please install Docker Compose first."
            exit 1
        fi

        # Copy environment files
        if [ ! -f "backend/.env" ]; then
            cp backend/.env.example backend/.env
            print_info "Created backend/.env file"
        fi

        if [ ! -f "frontend/.env" ]; then
            cp frontend/.env.example frontend/.env
            print_info "Created frontend/.env file"
        fi

        # Start Docker containers
        print_info "Building and starting Docker containers..."
        docker-compose up -d --build

        echo ""
        print_success "Docker setup complete!"
        echo ""
        echo "Services running:"
        echo "- Frontend: http://localhost:3000"
        echo "- Backend API: http://localhost:8000"
        echo "- API Docs: http://localhost:8000/docs"
        echo ""
        echo "To view logs: docker-compose logs -f"
        echo "To stop: docker-compose down"
        ;;

    3)
        echo ""
        echo "Installing Ollama and LLaVA model..."
        echo ""

        # Check operating system
        OS=$(uname -s)

        case "$OS" in
            Linux*)
                print_info "Installing Ollama for Linux..."
                curl -fsSL https://ollama.com/install.sh | sh
                ;;
            Darwin*)
                print_info "Installing Ollama for macOS..."
                if command_exists brew; then
                    brew install ollama
                else
                    print_info "Please download Ollama from https://ollama.com/download"
                fi
                ;;
            *)
                print_error "Unsupported operating system: $OS"
                print_info "Please visit https://ollama.com/download for manual installation"
                exit 1
                ;;
        esac

        # Start Ollama service
        print_info "Starting Ollama service..."
        ollama serve &
        sleep 5

        # Pull LLaVA model
        print_info "Pulling LLaVA model (this may take a while)..."
        ollama pull llava

        echo ""
        print_success "Ollama and LLaVA model installed successfully!"
        echo ""
        echo "To test the model:"
        echo "ollama run llava"
        ;;

    4)
        echo "Exiting..."
        exit 0
        ;;

    *)
        print_error "Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "=========================================="
echo "   Setup Complete! Happy Coding! 🚀"
echo "=========================================="