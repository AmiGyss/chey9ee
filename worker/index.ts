import { createClient } from '@supabase/supabase-js';

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);

      if (url.pathname === '/api/comments' && request.method === 'GET') {
        const { data, error } = await supabase
          .from('comments')
          .select('id, user_id, name, content, avatar_url, created_at, parent_id')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('[GET /api/comments] Supabase error:', error.message);
          return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const all = (data || []).map((r: any) => ({ ...r, replies: [] }));
        const byId = new Map(all.map((r: any) => [r.id, r]));
        const roots: any[] = [];

        for (const row of all) {
          if (row.parent_id && byId.has(row.parent_id)) {
            byId.get(row.parent_id).replies.push(row);
          } else {
            roots.push(row);
          }
        }

        return new Response(JSON.stringify(roots), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname === '/api/comments' && request.method === 'POST') {
        const authHeader = request.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
          return new Response(JSON.stringify({ error: '未登录' }), {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const token = authHeader.slice(7);
        const { data: userData, error: authError } = await supabase.auth.getUser(token);

        if (authError || !userData.user) {
          console.error('[POST /api/comments] Auth error:', authError?.message || 'no user');
          return new Response(JSON.stringify({ error: '身份验证失败' }), {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const user = userData.user;

        let body: any;
        try {
          body = await request.json();
        } catch (e: any) {
          console.error('[POST /api/comments] JSON parse error:', e?.message);
          return new Response(JSON.stringify({ error: '请求体不是合法 JSON' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const { content, parent_id = null } = body;
        const name = user.user_metadata?.name
          || user.email?.split('@')[0]
          || '匿名';
        const avatar_url = user.user_metadata?.avatar_url || null;

        if (!content || !content.trim()) {
          return new Response(JSON.stringify({ error: '留言内容不能为空' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        console.log('[POST /api/comments] inserting:', JSON.stringify({
          user_id: user.id, name, avatar_url, content: content.trim(), parent_id,
        }));

        const { data: inserted, error: insertError } = await supabase
          .from('comments')
          .insert({
            user_id: user.id,
            name,
            avatar_url,
            content: content.trim(),
            parent_id,
          })
          .select()
          .single();

        if (insertError) {
          console.error('[POST /api/comments] Insert error:', insertError.message);
          console.error('[POST /api/comments] Full error:', JSON.stringify(insertError));
          return new Response(JSON.stringify({ error: insertError.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ message: '留言成功', data: inserted }), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      if (url.pathname.startsWith('/api/comments/') && request.method === 'DELETE') {
        const id = url.pathname.split('/').pop();
        const authHeader = request.headers.get('Authorization');

        if (!authHeader?.startsWith('Bearer ')) {
          return new Response(JSON.stringify({ error: '未登录' }), {
            status: 401,
            headers: corsHeaders,
          });
        }

        const token = authHeader.slice(7);
        const { data: userData, error: authError } = await supabase.auth.getUser(token);

        if (authError || !userData.user) {
          return new Response(JSON.stringify({ error: '身份验证失败' }), {
            status: 401,
            headers: corsHeaders,
          });
        }

        const user = userData.user;

        const { data: comment, error: fetchError } = await supabase
          .from('comments')
          .select('user_id')
          .eq('id', id)
          .single();

        if (fetchError || !comment) {
          return new Response(JSON.stringify({ error: '留言不存在' }), {
            status: 404,
            headers: corsHeaders,
          });
        }

        if (comment.user_id !== user.id) {
          return new Response(JSON.stringify({ error: '你没有权限删除这条留言' }), {
            status: 403,
            headers: corsHeaders,
          });
        }

        const { error: deleteError } = await supabase
          .from('comments')
          .delete()
          .eq('id', id);

        if (deleteError) {
          console.error('[DELETE] error:', deleteError.message);
          return new Response(JSON.stringify({ error: deleteError.message }), {
            status: 500,
            headers: corsHeaders,
          });
        }

        return new Response(JSON.stringify({ message: '删除成功' }), {
          status: 200,
          headers: corsHeaders,
        });
      }

      return new Response('Not Found', { status: 404 });
    } catch (e: any) {
      console.error('[WORKER UNCAUGHT]', e?.message);
      console.error('[WORKER UNCAUGHT] stack:', e?.stack);
      return new Response(JSON.stringify({ error: e?.message || '未知服务端错误' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};
