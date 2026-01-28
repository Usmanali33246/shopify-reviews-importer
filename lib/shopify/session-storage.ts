// =========================================
// Supabase Session Storage for Shopify
// =========================================
// App Store Ready: Persistent session storage

import { Session } from '@shopify/shopify-api';
import { createServerClient } from '../supabase';

/**
 * Session table structure (create if needed):
 * CREATE TABLE shopify_sessions (
 *   id TEXT PRIMARY KEY,
 *   shop TEXT NOT NULL,
 *   state TEXT NOT NULL,
 *   is_online BOOLEAN DEFAULT FALSE,
 *   scope TEXT,
 *   expires TIMESTAMPTZ,
 *   access_token TEXT,
 *   user_id TEXT,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 */

export class SupabaseSessionStorage {
    private readonly tableName = 'shopify_sessions';

    private getClient() {
        return createServerClient();
    }

    async storeSession(session: Session): Promise<boolean> {
        try {
            const supabase = this.getClient();
            const sessionData = {
                id: session.id,
                shop: session.shop,
                state: session.state,
                is_online: session.isOnline,
                scope: session.scope,
                expires: session.expires ? new Date(session.expires).toISOString() : null,
                access_token: session.accessToken,
                user_id: session.onlineAccessInfo?.associated_user?.id?.toString(),
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase
                .from(this.tableName)
                .upsert(sessionData, { onConflict: 'id' });

            if (error) {
                console.error('Error storing session:', error);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Exception storing session:', error);
            return false;
        }
    }

    async loadSession(id: string): Promise<Session | undefined> {
        try {
            const supabase = this.getClient();
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('id', id)
                .single();

            if (error || !data) {
                return undefined;
            }

            const session = new Session({
                id: data.id,
                shop: data.shop,
                state: data.state,
                isOnline: data.is_online || false,
            });

            if (data.expires) {
                session.expires = new Date(data.expires);
            }

            if (data.scope) {
                session.scope = data.scope;
            }

            if (data.access_token) {
                session.accessToken = data.access_token;
            }

            return session;
        } catch (error) {
            console.error('Exception loading session:', error);
            return undefined;
        }
    }

    async deleteSession(id: string): Promise<boolean> {
        try {
            const supabase = this.getClient();
            const { error } = await supabase
                .from(this.tableName)
                .delete()
                .eq('id', id);

            if (error) {
                console.error('Error deleting session:', error);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Exception deleting session:', error);
            return false;
        }
    }

    async deleteSessions(ids: string[]): Promise<boolean> {
        try {
            const supabase = this.getClient();
            const { error } = await supabase
                .from(this.tableName)
                .delete()
                .in('id', ids);

            if (error) {
                console.error('Error deleting sessions:', error);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Exception deleting sessions:', error);
            return false;
        }
    }

    async findSessionsByShop(shop: string): Promise<Session[]> {
        try {
            const supabase = this.getClient();
            const { data, error } = await supabase
                .from(this.tableName)
                .select('*')
                .eq('shop', shop);

            if (error || !data) {
                return [];
            }

            return data.map(row => {
                const session = new Session({
                    id: row.id,
                    shop: row.shop,
                    state: row.state,
                    isOnline: row.is_online || false,
                });

                if (row.expires) {
                    session.expires = new Date(row.expires);
                }

                if (row.scope) {
                    session.scope = row.scope;
                }

                if (row.access_token) {
                    session.accessToken = row.access_token;
                }

                return session;
            });
        } catch (error) {
            console.error('Exception finding sessions:', error);
            return [];
        }
    }
}
