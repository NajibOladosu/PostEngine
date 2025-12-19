import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Simple env parser
const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    if (line.includes('=')) {
        const [k, v] = line.split('=');
        env[k.trim()] = v.trim().replace(/^["']|["']$/g, '');
    }
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function upload() {
    const images = [
        { name: 'premium_1.png', path: '/Users/najiboladosu/.gemini/antigravity/brain/0c8539b2-28f0-45e0-a181-1fe200838d57/premium_saas_glassmorphism_interface_1_1766117527416.png' },
        { name: 'premium_2.png', path: '/Users/najiboladosu/.gemini/antigravity/brain/0c8539b2-28f0-45e0-a181-1fe200838d57/premium_saas_abstract_tech_3d_2_1766117542546.png' }
    ];

    for (const img of images) {
        if (!fs.existsSync(img.path)) {
            console.error(`File not found: ${img.path}`);
            continue;
        }
        const fileContent = fs.readFileSync(img.path);
        const { data, error } = await supabase.storage
            .from('post-assets')
            .upload(img.name, fileContent, {
                contentType: 'image/png',
                upsert: true
            });

        if (error) {
            console.error(`Error uploading ${img.name}:`, error.message);
        } else {
            console.log(`Uploaded ${img.name} successfully:`, data.path);
        }
    }
}

upload();
