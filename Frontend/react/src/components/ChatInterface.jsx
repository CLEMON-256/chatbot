import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import {
    Box, TextField, Button, Paper as Pages, Typography,
    CircularProgress, Avatar, List, ListItem, ListItemAvatar, ListItemText,
    Divider
} from '@mui/material';

import { Send as SendIcon } from '@mui/icons-material';
import MarkdownRender from './MarkdownRender';


const ChatInterface = () => {
    const [prompt, setPrompt] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

   const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userMessage = { text: prompt, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setPrompt('');
    setLoading(true);

    try {
        const response = await axios.post('http://localhost:8000/api/process_prompt/',{
            prompt: `Provide detailed instructions, guidance, and code examples for: ${prompt}`,
        });

        const aiMessage = { text: response.data.response, sender: 'ai' };
        setMessages(prev => [...prev, aiMessage]);
    }  catch (error) {
        console.error('Error processing prompt:', error);
        if (error.response) {
            console.error('Server responded with:', error.response.data);
            console.error('Status code:', error.response.status);
        }
        let errorMsg = 'Error processing prompt';
        if (error.response && error.response.status === 404) {
            errorMsg = 'Error 404: Backend endpoint not found. Check your server URL.';
        } else if (error.response && error.response.data && error.response.data.error) {
            errorMsg = `Error: ${error.response.data.error}`;
        }
        const errorMessage = { text: errorMsg, sender: 'ai' };
        setMessages(prev => [...prev, errorMessage]);
    } finally {
        setLoading(false);
    }
   };

   return (
       <Pages elevation={3} sx={{ p: 2, height: '80vh', display: 'flex', flexDirection: 'column' }}>
           <Typography variant="h5" align="center" gutterBottom>
               AI Chat Assistant
           </Typography>
           <Divider sx={{ mb: 2 }} />
           <Box sx={{ flexGrow: 1, overflow: 'auto', mb: 2 }}>
               <List>
                   {messages.map((msg, index) => (
                       <ListItem key={index} sx={{ flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row' }}>
                           <ListItemAvatar>
                               <Avatar>{msg.sender === 'user' ? 'U' : 'AI'}</Avatar>
                           </ListItemAvatar>
                           <Box sx={{
                               bgcolor: msg.sender === 'user' ? 'red' : 'green',
                               color: msg.sender === 'user' ? 'white' : 'black',
                               borderRadius: 2,
                               p: 1,
                               px: 2
                           }}>
                               <ListItemText
                                   primary={
                                       <MarkdownRender>
                                           {msg.text}
                                       </MarkdownRender>
                                   }
                                   secondary={msg.sender}
                                   secondaryTypographyProps={{ sx: { color: msg.sender === 'user' ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.6)' } }}
                                   primaryTypographyProps={{ component: 'div' }}
                               />
                           </Box>
                       </ListItem>
                   ))}
                   <div ref={messagesEndRef} />
               </List>
               {loading && <CircularProgress />}
           </Box>
           <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1 }}>
               <TextField
                   fullWidth
                   value={prompt}
                   onChange={(e) => setPrompt(e.target.value)}
                   placeholder="Type a message"
                   disabled={loading}
               />
               <Button type="submit" variant="contained" endIcon={<SendIcon />} disabled={loading}>
                   Send
               </Button>
           </Box>
       </Pages>
   );
};

export default ChatInterface;
   
   
 
