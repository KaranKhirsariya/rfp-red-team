import axios from 'axios';
import { StartResponse, StateResponse } from '../types';

const API_BASE_URL = 'http://localhost:8000';

export const api = {
    start: async (rfpText: string, files: File[] = []): Promise<StartResponse> => {
        const formData = new FormData();
        formData.append('rfp_text', rfpText);
        files.forEach(file => formData.append('files', file));

        const response = await axios.post(`${API_BASE_URL}/start`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getState: async (threadId: string): Promise<StateResponse> => {
        const response = await axios.get(`${API_BASE_URL}/state/${threadId}`);
        return response.data;
    },

    resume: async (threadId: string, approved: boolean): Promise<any> => {
        const response = await axios.post(`${API_BASE_URL}/resume/${threadId}`, { approved });
        return response.data;
    }
};
