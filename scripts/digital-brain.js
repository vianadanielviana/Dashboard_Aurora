/**
 * Digital Brain Visualization
 * Canvas-based neural network animation
 */

const NeuralNetwork = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    nodes: [],
    mouse: { x: -1000, y: -1000 },
    animationId: null,

    // Configuration
    config: {
        nodeCount: 120,
        connectionDistance: 200, // Distance to connect nodes
        mouseDistance: 150,      // Distance for mouse interaction
        nodeSpeed: 0.4,
        colors: {
            node: '#5E5CE6',     // Indigo/Purple
            nodeHighlight: '#C9B298', // Gold
            line: 'rgba(94, 92, 230, 0.2)',
            lineHighlight: 'rgba(201, 178, 152, 0.4)'
        }
    },

    init: function () {
        this.canvas = document.getElementById('neuralNetworkCanvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.resize();

        // Create initial nodes
        for (let i = 0; i < this.config.nodeCount; i++) {
            this.nodes.push(this.createNode());
        }

        // Central Node (Fixed)
        this.nodes.push({
            x: this.width / 2,
            y: this.height / 2,
            vx: 0,
            vy: 0,
            radius: 8,
            isCentral: true,
            color: '#C9B298', // Gold
            phase: 0
        });

        // Event Listeners
        window.addEventListener('resize', () => this.resize());

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.x = -1000;
            this.mouse.y = -1000;
        });

        // Forçar resize após um pequeno delay para garantir dimensões corretas
        setTimeout(() => {
            this.resize();
            // Re-centralizar o nó central após resize
            const centralNode = this.nodes.find(n => n.isCentral);
            if (centralNode) {
                centralNode.x = this.width / 2;
                centralNode.y = this.height / 2;
            }
        }, 100);

        this.animate();
        console.log('Digital Brain initialized');
    },

    resize: function () {
        const parent = this.canvas.parentElement;
        this.width = parent.clientWidth;
        this.height = parent.clientHeight;

        // Handle high DPI displays
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);

        // Re-center central node if it exists
        const centralNode = this.nodes.find(n => n.isCentral);
        if (centralNode) {
            centralNode.x = this.width / 2;
            centralNode.y = this.height / 2;
        }
    },

    createNode: function () {
        return {
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * this.config.nodeSpeed,
            vy: (Math.random() - 0.5) * this.config.nodeSpeed,
            radius: Math.random() * 2 + 1, // 1px to 3px
            phase: Math.random() * Math.PI * 2, // For size pulsation
            isCentral: false
        };
    },

    drawNode: function (node) {
        this.ctx.beginPath();

        // Pulsating size for all nodes slightly
        const pulse = Math.sin(Date.now() * 0.003 + node.phase) * 0.5 + 1;
        const radius = node.isCentral ? node.radius + (pulse * 2) : node.radius * pulse;

        this.ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

        if (node.isCentral) {
            // Glow for central node
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = node.color;
            this.ctx.fillStyle = node.color;
        } else {
            // Check interaction with mouse
            const dx = this.mouse.x - node.x;
            const dy = this.mouse.y - node.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.config.mouseDistance) {
                this.ctx.fillStyle = this.config.colors.nodeHighlight;
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = this.config.colors.nodeHighlight;
            } else {
                this.ctx.fillStyle = this.config.colors.node;
                this.ctx.shadowBlur = 0;
            }
        }

        this.ctx.fill();
        this.ctx.shadowBlur = 0; // Reset
    },

    drawConnection: function (nodeA, nodeB, dist) {
        const opacity = 1 - (dist / this.config.connectionDistance);

        this.ctx.beginPath();
        this.ctx.moveTo(nodeA.x, nodeA.y);
        this.ctx.lineTo(nodeB.x, nodeB.y);

        if (nodeA.isCentral || nodeB.isCentral) {
            this.ctx.strokeStyle = `rgba(201, 178, 152, ${opacity * 0.8})`; // Goldish connection to center
        } else {
            this.ctx.strokeStyle = `rgba(94, 92, 230, ${opacity * 0.5})`; // Default info color
        }

        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    },

    animate: function () {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Update and Draw Nodes
        this.nodes.forEach(node => {
            if (!node.isCentral) {
                // Move nodes
                node.x += node.vx;
                node.y += node.vy;

                // Bounce off walls
                if (node.x < 0 || node.x > this.width) node.vx *= -1;
                if (node.y < 0 || node.y > this.height) node.vy *= -1;

                // Mouse Interaction (Drift away slightly)
                const dx = this.mouse.x - node.x;
                const dy = this.mouse.y - node.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    const force = (100 - dist) / 100;
                    node.x -= (dx / dist) * force * 0.5;
                    node.y -= (dy / dist) * force * 0.5;
                }
            }

            this.drawNode(node);
        });

        // Draw Main Golden Connection (Centralizada)
        this.drawMainGoldenConnection();

        // Draw Connections
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];

                const dx = nodeA.x - nodeB.x;
                const dy = nodeA.y - nodeB.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.config.connectionDistance) {
                    this.drawConnection(nodeA, nodeB, dist);
                }
            }
        }

        this.animationId = requestAnimationFrame(() => this.animate());
    },

    // Conexão dourada principal centralizada
    drawMainGoldenConnection: function () {
        const centerX = this.width / 2;
        const centerY = this.height / 2;

        // Linha diagonal passando pelo centro
        const startX = 0;
        const startY = this.height;
        const endX = this.width;
        const endY = 0;

        // Animação de opacidade pulsante
        const pulse = Math.sin(Date.now() * 0.002) * 0.2 + 0.6;

        // Gradiente dourado
        const gradient = this.ctx.createLinearGradient(startX, startY, endX, endY);
        gradient.addColorStop(0, `rgba(201, 178, 152, 0)`);
        gradient.addColorStop(0.3, `rgba(201, 178, 152, ${pulse * 0.6})`);
        gradient.addColorStop(0.5, `rgba(201, 178, 152, ${pulse})`);
        gradient.addColorStop(0.7, `rgba(201, 178, 152, ${pulse * 0.6})`);
        gradient.addColorStop(1, `rgba(201, 178, 152, 0)`);

        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        this.ctx.lineWidth = 1;
    }
};

// Export for use in app.js
window.NeuralNetwork = NeuralNetwork;
