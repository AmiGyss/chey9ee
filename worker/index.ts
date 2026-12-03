import { createClient } from '@supabase/supabase-js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request: Request, env: any): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);

    const jsonCors = (obj: any, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    try {
      const supabaseUrl = (env.SUPABASE_URL || 'https://kihqlvhgbtfmsyzpnceq.supabase.co');
      const supabaseKey = (env.SUPABASE_KEY || 'sb_publishable_o_nMyQ2qfdRMkcWSSKGIDg_w4TWRYYl');
      console.log("[ENV CHECK] SUPABASE_URL =", supabaseUrl);
      console.log("[ENV CHECK] SUPABASE_KEY length =", supabaseKey.length);

      const supabase = createClient(supabaseUrl, supabaseKey);

      if (url.pathname === '/api/comments' && request.method === 'GET') {
        const { data, error } = await supabase
          .from('comments')
          .select('id, user_id, name, content, avatar_url, created_at, parent_id')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('[GET] Supabase error:', error.message);
          return jsonCors({ error: error.message }, 500);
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

        return jsonCors(roots);
      }

      if (url.pathname === '/api/comments' && request.method === 'POST') {
        const authHeader = request.headers.get('Authorization');
        console.log('[POST] raw authHeader =', authHeader ? `${authHeader.slice(0, 20)}... (len=${authHeader.length})` : 'MISSING');
        if (!authHeader?.startsWith('Bearer ')) {
          return jsonCors({ error: '未登录' }, 401);
        }

        const token = authHeader.slice(7);
        console.log('[POST] token length =', token.length, '| first 30 chars =', token.slice(0, 30));
        const { data: userData, error: authError } = await supabase.auth.getUser(token);

        if (authError || !userData.user) {
          console.error('[POST] Auth FAILED:', JSON.stringify(authError));
          console.error('[POST] userData:', JSON.stringify(userData));
          return jsonCors({ error: `身份验证失败: ${authError?.message || '无用户信息'}` }, 401);
        }

        console.log('[POST] Auth OK, user.id =', userData.user.id);

        const user = userData.user;

        let body: any;
        try {
          body = await request.json();
        } catch (e: any) {
          return jsonCors({ error: '请求体不是合法 JSON' }, 400);
        }

        const { content, parent_id = null } = body;
        const name = user.user_metadata?.name
          || user.email?.split('@')[0]
          || '匿名';
        const avatar_url = user.user_metadata?.avatar_url || null;

        if (!content || !content.trim()) {
          return jsonCors({ error: '留言内容不能为空' }, 400);
        }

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
          console.error('[POST] Insert error:', insertError.message);
          return jsonCors({ error: insertError.message }, 500);
        }

        return jsonCors({ message: '留言成功', data: inserted }, 201);
      }

      if (url.pathname.startsWith('/api/comments/') && request.method === 'DELETE') {
        const id = url.pathname.split('/').pop();
        const authHeader = request.headers.get('Authorization');

        if (!authHeader?.startsWith('Bearer ')) {
          return jsonCors({ error: '未登录' }, 401);
        }

        const token = authHeader.slice(7);
        const { data: userData, error: authError } = await supabase.auth.getUser(token);

        if (authError || !userData.user) {
          return jsonCors({ error: '身份验证失败' }, 401);
        }

        const user = userData.user;

        const { data: comment, error: fetchError } = await supabase
          .from('comments')
          .select('user_id')
          .eq('id', id)
          .single();

        if (fetchError || !comment) {
          return jsonCors({ error: '留言不存在' }, 404);
        }

        if (comment.user_id !== user.id) {
          return jsonCors({ error: '你没有权限删除这条留言' }, 403);
        }

        const { error: deleteError } = await supabase
          .from('comments')
          .delete()
          .eq('id', id);

        if (deleteError) {
          console.error('[DELETE] error:', deleteError.message);
          return jsonCors({ error: deleteError.message }, 500);
        }

        return jsonCors({ message: '删除成功' });
      }

      return jsonCors({ error: 'Not Found' }, 404);
    } catch (e: any) {
      console.error('[WORKER UNCAUGHT]', e?.message);
      return jsonCors({ error: e?.message || '未知服务端错误' }, 500);
    }
  },
};
