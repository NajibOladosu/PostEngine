import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import { execSync } from 'child_process';

const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    if (line.includes('=')) {
        const [k, v] = line.split('=');
        env[k.trim()] = v.trim().replace(/^["']|["']$/g, '');
    }
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function fulfill() {
    try {
        const { data: posts, error } = await supabase
            .from('posts')
            .select('*')
            .is('asset_url', null)
            .not('image_prompt', 'is', null);

        if (error) {
            console.error("[ERROR] Error fetching posts:", error.message);
            return;
        }

        if (posts.length > 0) {
            console.log(`[LISTEN] Found ${posts.length} pending fulfillment requests.`);
        }

        for (const post of posts) {
            console.log(`[REQUEST] Post: ${post.id}`);
            console.log(`[PROMPT] ${post.image_prompt.substring(0, 100)}...`);

            // Log the specific fulfillment signal for the Agent
            console.log(`AGENT_FULFILL_REQUEST|${post.id}|${post.image_prompt}`);

            // Optional: Mark as "In Progress" in DB if we had a status for it
        }
    } catch (e) {
        console.error("[CRITICAL] Fulfillment loop failed:", e.message);
    }
}

// Check every 10 seconds
setInterval(fulfill, 10000);
fulfill();
