
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bhfmhulbuxuhutbdwdtg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJoZm1odWxidXh1aHV0YmR3ZHRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5Njc5NzAsImV4cCI6MjA4NTU0Mzk3MH0.d3XVsFwOK7UaVrlJ9b8yWL7j98qOs87HDbsvPFRBZEU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function register() {
    const { data, error } = await supabase.auth.signUp({
        email: 'rodrigojvc@gmail.com',
        password: '131313',
        options: {
            data: {
                full_name: 'Rodrigo',
            }
        }
    });

    if (error) {
        console.error('Erro ao cadastrar:', error.message);
        process.exit(1);
    } else {
        console.log('Usuário cadastrado com sucesso!');
        console.log('ID:', data.user.id);
        process.exit(0);
    }
}

register();
