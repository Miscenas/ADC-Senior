import { supabase } from './supabase';

// Configuração do Google API
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
console.log('🔑 Google Client ID:', GOOGLE_CLIENT_ID ? 'Configurado' : 'NÃO CONFIGURADO');
const CALENDAR_SCOPES = 'https://www.googleapis.com/auth/calendar.events';
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'];

// Estado global de autenticação
let gapi: any = null;
let tokenClient: any = null;
let isGapiInitialized = false;
let isTokenClientInitialized = false;
let currentAccessToken: string | null = null;

// Interface para eventos
export interface CalendarEvent {
    id?: string;
    summary: string;
    description?: string;
    start: {
        dateTime: string;
        timeZone?: string;
    };
    end: {
        dateTime: string;
        timeZone?: string;
    };
    reminders?: {
        useDefault: boolean;
        overrides?: Array<{
            method: 'email' | 'popup';
            minutes: number;
        }>;
    };
}

/**
 * Inicializa o Google API Client com bibliotecas modernas
 */
export const initGoogleCalendar = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (isGapiInitialized && isTokenClientInitialized) {
            console.log('✅ Google APIs já inicializadas');
            resolve();
            return;
        }

        console.log('📦 Carregando scripts do Google...');
        
        // Verificar se os scripts já foram carregados globalmente
        if ((window as any).google && (window as any).gapi) {
            console.log('📦 Scripts já carregados, inicializando APIs...');
            // Inicializar APIs diretamente
            const initializeExistingApis = async () => {
                try {
                    console.log('🔧 Inicializando Token Client...');
                    tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
                        client_id: GOOGLE_CLIENT_ID,
                        scope: CALENDAR_SCOPES,
                        callback: (tokenResponse: any) => {
                            console.log('🔄 Callback do token recebido:', tokenResponse);
                            if (tokenResponse && tokenResponse.access_token) {
                                currentAccessToken = tokenResponse.access_token;
                                console.log('✅ Token obtido com sucesso');
                            } else {
                                console.error('❌ Erro ao obter token:', tokenResponse);
                            }
                        },
                    });
                    isTokenClientInitialized = true;
                    console.log('✅ Token Client inicializado');
                    
                    console.log('🔧 Inicializando GAPI Client...');
                    gapi = (window as any).gapi;
                    await gapi.load('client', async () => {
                        console.log('📦 GAPI client carregado, inicializando...');
                        await gapi.client.init({
                            discoveryDocs: DISCOVERY_DOCS,
                        });
                        isGapiInitialized = true;
                        console.log('✅ Google Calendar API inicializada com sucesso');
                        resolve();
                    });
                } catch (error) {
                    console.error('❌ Erro ao inicializar Google APIs:', error);
                    reject(error);
                }
            };
            initializeExistingApis();
            return;
        }
        
        // Carregar GIS (Google Identity Services)
        const gisScript = document.createElement('script');
        gisScript.src = 'https://accounts.google.com/gsi/client';
        gisScript.async = true;
        gisScript.defer = true;
        
        // Carregar GAPI
        const gapiScript = document.createElement('script');
        gapiScript.src = 'https://apis.google.com/js/api.js';
        
        let gisLoaded = false;
        let gapiLoaded = false;
        
        const initializeApis = async () => {
            try {
                console.log('🔧 Inicializando Token Client...');
                // Inicializar Token Client (GIS)
                tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
                    client_id: GOOGLE_CLIENT_ID,
                    scope: CALENDAR_SCOPES,
                    callback: (tokenResponse: any) => {
                        console.log('🔄 Callback do token recebido:', tokenResponse);
                        if (tokenResponse && tokenResponse.access_token) {
                            currentAccessToken = tokenResponse.access_token;
                            console.log('✅ Token obtido com sucesso');
                        } else {
                            console.error('❌ Erro ao obter token:', tokenResponse);
                        }
                    },
                });
                isTokenClientInitialized = true;
                console.log('✅ Token Client inicializado');
                
                console.log('🔧 Inicializando GAPI Client...');
                // Inicializar GAPI Client
                gapi = (window as any).gapi;
                await gapi.load('client', async () => {
                    console.log('📦 GAPI client carregado, inicializando...');
                    await gapi.client.init({
                        discoveryDocs: DISCOVERY_DOCS,
                    });
                    isGapiInitialized = true;
                    console.log('✅ Google Calendar API inicializada com sucesso');
                    resolve();
                });
                
            } catch (error) {
                console.error('❌ Erro ao inicializar Google APIs:', error);
                console.error('❌ Stack trace:', error.stack);
                reject(error);
            }
        };
        
        const checkBothLoaded = () => {
            if (gisLoaded && gapiLoaded) {
                initializeApis();
            }
        };
        
        gisScript.onload = () => {
            console.log('✅ GIS (Google Identity Services) carregado');
            gisLoaded = true;
            checkBothLoaded();
        };
        
        gapiScript.onload = () => {
            console.log('✅ GAPI carregado');
            gapiLoaded = true;
            checkBothLoaded();
        };
        
        gisScript.onerror = (error) => {
            console.error('❌ Erro ao carregar GIS:', error);
            reject(error);
        };
        
        gapiScript.onerror = (error) => {
            console.error('❌ Erro ao carregar GAPI:', error);
            reject(error);
        };
        
        document.body.appendChild(gisScript);
        document.body.appendChild(gapiScript);
    });
};

/**
 * Inicia o fluxo de autenticação OAuth
 */
export const signInWithGoogle = (): Promise<boolean> => {
    console.log('🚀 Iniciando signInWithGoogle...');
    
    if (!isGapiInitialized || !isTokenClientInitialized) {
        console.error('❌ APIs não inicializadas. Use initGoogleCalendar() primeiro.');
        return Promise.resolve(false);
    }

    if (!tokenClient) {
        console.error('❌ Token Client não está disponível');
        return Promise.resolve(false);
    }

    console.log('🔐 Solicitando token OAuth diretamente...');
    
    // Retornar Promise que será resolvida pelo callback
    return new Promise((resolve) => {
        // Definir callback dinamicamente para garantir que seja chamado
        const originalCallback = tokenClient.callback;
        tokenClient.callback = (tokenResponse: any) => {
            console.log('🔄 requestAccessToken callback recebido:', tokenResponse);
            
            // Restaurar callback original se existir
            if (originalCallback) {
                originalCallback(tokenResponse);
            }
            
            if (tokenResponse && tokenResponse.access_token) {
                currentAccessToken = tokenResponse.access_token;
                console.log('✅ Autenticado com Google Calendar');
                resolve(true);
            } else {
                console.error('❌ Erro ao obter token:', tokenResponse);
                resolve(false);
            }
        };
        
        // Fazer a solicitação diretamente (isso deve ser chamado por um clique do usuário)
        try {
            tokenClient.requestAccessToken({
                prompt: 'consent'
            });
        } catch (error) {
            console.error('❌ Erro ao solicitar token:', error);
            resolve(false);
        }
    });
};

/**
 * Desconecta o usuário do Google Calendar
 */
export const signOutFromGoogle = async (): Promise<void> => {
    if (currentAccessToken) {
        // Revogar o token
        (window as any).google.accounts.oauth2.revoke(currentAccessToken);
        currentAccessToken = null;
        console.log('✅ Desconectado do Google Calendar');
    }
};

/**
 * Verifica se o usuário está autenticado
 */
export const isSignedIn = (): boolean => {
    return !!currentAccessToken;
};

/**
 * Lista os próximos eventos do calendário
 */
export const listCalendarEvents = async (maxResults: number = 10): Promise<CalendarEvent[]> => {
    try {
        if (!isSignedIn()) {
            throw new Error('Usuário não autenticado');
        }

        const response = await gapi.client.calendar.events.list({
            calendarId: 'primary',
            timeMin: new Date().toISOString(),
            showDeleted: false,
            singleEvents: true,
            maxResults,
            orderBy: 'startTime',
        }, {
            headers: {
                'Authorization': `Bearer ${currentAccessToken}`
            }
        });

        return response.result.items || [];
    } catch (error) {
        console.error('❌ Erro ao listar eventos:', error);
        return [];
    }
};

/**
 * Cria um novo evento no Google Calendar
 */
export const createCalendarEvent = async (event: CalendarEvent): Promise<string | null> => {
    try {
        if (!isSignedIn()) {
            throw new Error('Usuário não autenticado');
        }

        const response = await gapi.client.calendar.events.insert({
            calendarId: 'primary',
            resource: event,
        }, {
            headers: {
                'Authorization': `Bearer ${currentAccessToken}`
            }
        });

        console.log('✅ Evento criado:', response.result.id);
        return response.result.id;
    } catch (error) {
        console.error('❌ Erro ao criar evento:', error);
        return null;
    }
};

/**
 * Atualiza um evento existente
 */
export const updateCalendarEvent = async (eventId: string, event: CalendarEvent): Promise<boolean> => {
    try {
        if (!isSignedIn()) {
            throw new Error('Usuário não autenticado');
        }

        await gapi.client.calendar.events.update({
            calendarId: 'primary',
            eventId,
            resource: event,
        }, {
            headers: {
                'Authorization': `Bearer ${currentAccessToken}`
            }
        });

        console.log('✅ Evento atualizado');
        return true;
    } catch (error) {
        console.error('❌ Erro ao atualizar evento:', error);
        return false;
    }
};

/**
 * Deleta um evento do calendário
 */
export const deleteCalendarEvent = async (eventId: string): Promise<boolean> => {
    try {
        if (!isSignedIn()) {
            throw new Error('Usuário não autenticado');
        }

        await gapi.client.calendar.events.delete({
            calendarId: 'primary',
            eventId,
        }, {
            headers: {
                'Authorization': `Bearer ${currentAccessToken}`
            }
        });

        console.log('✅ Evento deletado');
        return true;
    } catch (error) {
        console.error('❌ Erro ao deletar evento:', error);
        return false;
    }
};
