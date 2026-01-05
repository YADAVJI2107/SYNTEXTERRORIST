const express = require('express');
const router = express.Router();

// Mock data for system status
const systemData = {
  cpu: 45,
  memory: 62,
  network: 78,
  security: 92,
  threats: 3,
  scans: 1247
};

// Get system status
router.get('/status', (req, res) => {
  // Simulate random fluctuations
  const data = {
    cpu: Math.min(100, Math.max(0, systemData.cpu + (Math.random() - 0.5) * 10)),
    memory: Math.min(100, Math.max(0, systemData.memory + (Math.random() - 0.5) * 10)),
    network: Math.min(100, Math.max(0, systemData.network + (Math.random() - 0.5) * 10)),
    security: Math.min(100, Math.max(0, systemData.security + (Math.random() - 0.5) * 5)),
    threats: Math.max(0, systemData.threats + Math.floor((Math.random() - 0.7) * 3)),
    scans: systemData.scans + Math.floor(Math.random() * 5)
  };
  
  res.json(data);
});

// Get threat data
router.get('/threats', (req, res) => {
  const threats = [
    {
      id: 1,
      type: 'Malware',
      severity: 'High',
      source: '192.168.1.105',
      timestamp: new Date().toISOString()
    },
    {
      id: 2,
      type: 'DDoS Attack',
      severity: 'Medium',
      source: '10.0.0.15',
      timestamp: new Date().toISOString()
    },
    {
      id: 3,
      type: 'Phishing Attempt',
      severity: 'Low',
      source: 'email@spam.com',
      timestamp: new Date().toISOString()
    }
  ];
  
  res.json(threats);
});

// Get scan history
router.get('/scans', (req, res) => {
  const scans = [];
  for (let i = 0; i < 10; i++) {
    scans.push({
      id: i + 1,
      type: ['Full System', 'Network', 'Security', 'Vulnerability'][Math.floor(Math.random() * 4)],
      status: Math.random() > 0.2 ? 'Completed' : 'In Progress',
      timestamp: new Date(Date.now() - i * 3600000).toISOString()
    });
  }
  
  res.json(scans);
});

module.exports = router;