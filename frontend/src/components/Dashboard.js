// frontend/src/components/Dashboard.js - UPDATED FOR MUI v2
import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Button, Card, CardContent,
  Grid, Paper, Avatar
} from '@mui/material';
import { authAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import ChatIcon from '@mui/icons-material/Chat';
import PsychologyIcon from '@mui/icons-material/Psychology';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await authAPI.getProfile();
        setUser(response.data.user);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleStartChat = () => {
    navigate('/chatbot');
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography>Loading...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header with Welcome and Logout */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 4 
      }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', component: 'div' }}>
          Welcome, {user?.first_name || user?.username}!
        </Typography>
        <Button variant="outlined" onClick={handleLogout}>
          Logout
        </Button>
      </Box>

      {/* Main Content Grid */}
      <Grid container spacing={4}>
        {/* Chatbot Section - Left Side */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper 
            elevation={3} 
            sx={{ 
              p: 4, 
              borderRadius: 2,
              backgroundColor: '#f8f9fa',
              height: '100%'
            }}
          >
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              textAlign: 'center'
            }}>
              <Avatar sx={{ 
                bgcolor: 'primary.main', 
                width: 80, 
                height: 80,
                mb: 3
              }}>
                <PsychologyIcon sx={{ fontSize: 40 }} />
              </Avatar>
              
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', component: 'div' }}>
                Conversation with AI
              </Typography>
              
              <Typography variant="body1" color="text.secondary" paragraph component="div">
                Chat naturally with our assistant who will analyze your personality in real-time
              </Typography>
              
              <Box sx={{ 
                textAlign: 'left', 
                mb: 4,
                '& .MuiTypography-root': { mb: 1 }
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ color: 'success.main', mr: 1 }}>✓</Box>
                  <Typography variant="body2" component="span">
                    More natural and authentic
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ color: 'success.main', mr: 1 }}>✓</Box>
                  <Typography variant="body2" component="span">
                    In-depth analysis in 3-4 minutes
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ color: 'success.main', mr: 1 }}>✓</Box>
                  <Typography variant="body2" component="span">
                    Profile generated automatically
                  </Typography>
                </Box>
              </Box>
              
              <Button
                variant="contained"
                size="large"
                startIcon={<ChatIcon />}
                onClick={handleStartChat}
                sx={{
                  px: 4,
                  py: 1.5,
                  borderRadius: 2,
                  fontSize: '1.1rem'
                }}
              >
                Start Conversation
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Quick Profile Info - Right Side */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', component: 'div' }}>
                Your Profile
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" component="div">
                  Username
                </Typography>
                <Typography variant="body1" component="div">
                  {user?.username}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" component="div">
                  Email
                </Typography>
                <Typography variant="body1" component="div">
                  {user?.email}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" component="div">
                  Location
                </Typography>
                <Typography variant="body1" component="div">
                  {user?.city}, {user?.country}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="body2" color="text.secondary" component="div">
                  Member since
                </Typography>
                <Typography variant="body1" component="div">
                  {new Date(user?.created_at).toLocaleDateString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;