function decodeJWT(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

const ADMIN_IDS = ['e1ea979b-9744-48d3-93b5-03583bec6604'];

function extractUser(request) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = decodeJWT(token);
  if (!payload || !payload.sub) return null;
  const isAdmin = ADMIN_IDS.includes(payload.sub);
  return {
    id: payload.sub,
    email: payload.email,
    name: payload.user_metadata?.name || payload.email?.split('@')[0] || '匿名',
    avatar_url: payload.user_metadata?.avatar_url || null,
    isAdmin,
  };
}

export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const supabaseUrl = 'https://kihqlvhgbtfmsyzpnceq.supabase.co/rest/v1';
    const supabaseKey = env.SUPABASE_KEY || 'sb_publishable_o_nMyQ2qfdRMkcWSSKGIDg_w4TWRYYl';

    // ---------- GET /api/comments（公开可读）----------
    if (path === '/api/comments' && request.method === 'GET') {
      try {
        const res = await fetch(
          `${supabaseUrl}/comments?select=id,user_id,name,content,avatar_url,created_at,parent_id,is_top&order=is_top.desc,created_at.desc`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
        );
        if (!res.ok) {
          const err = await res.text();
          return new Response(JSON.stringify({ error: err }), { status: 500, headers: corsHeaders });
        }
        const all = await res.json();
        const byId = new Map(all.map((r) => [r.id, { ...r, replies: [] }]));
        const roots = [];
        for (const row of all) {
          if (row.parent_id && byId.has(row.parent_id)) {
            byId.get(row.parent_id).replies.push(byId.get(row.id));
          } else {
            roots.push(byId.get(row.id));
          }
        }
        return new Response(JSON.stringify(roots), { status: 200, headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // ---------- POST /api/comments（需登录）----------
    if (path === '/api/comments' && request.method === 'POST') {
      const user = extractUser(request);
      if (!user) {
        return new Response(
          JSON.stringify({ success: false, error: '未登录或 Token 无效' }),
          { status: 401, headers: corsHeaders }
        );
      }

      try {
        const body = await request.json();
        const content = body.content?.trim();
        if (!content) {
          return new Response(
            JSON.stringify({ success: false, error: '留言内容不能为空' }),
            { status: 400, headers: corsHeaders }
          );
        }

        const payload = {
          content,
          user_id: user.id,
          name: user.name,
          avatar_url: user.avatar_url,
          parent_id: body.parent_id || null,
        };

        const res = await fetch(`${supabaseUrl}/comments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: 'return=representation',
          },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const err = await res.text();
          throw new Error(`Supabase: ${err}`);
        }

        const data = await res.json();
        return new Response(JSON.stringify({ success: true, data }), { status: 200, headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // ---------- DELETE /api/comments/:id（只能删自己的）----------
    if (path.startsWith('/api/comments/') && request.method === 'DELETE') {
      const user = extractUser(request);
      if (!user) {
        return new Response(
          JSON.stringify({ success: false, error: '未登录或 Token 无效' }),
          { status: 401, headers: corsHeaders }
        );
      }

      try {
        const id = path.split('/').pop();

        const check = await fetch(
          `${supabaseUrl}/comments?id=eq.${id}&select=user_id`,
          { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } }
        );
        if (!check.ok) throw new Error('查询留言失败');
        const existing = await check.json();
        if (!existing || existing.length === 0) {
          return new Response(
            JSON.stringify({ success: false, error: '留言不存在' }),
            { status: 404, headers: corsHeaders }
          );
        }
        if (!user.isAdmin && existing[0].user_id !== user.id) {
          return new Response(
            JSON.stringify({ success: false, error: '只能删除自己的留言' }),
            { status: 403, headers: corsHeaders }
          );
        }

        await fetch(`${supabaseUrl}/comments?id=eq.${id}`, {
          method: 'DELETE',
          headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
        });

        return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    // ---------- PATCH /api/comments/:id（管理员置顶/取消置顶）----------
    if (path.startsWith('/api/comments/') && request.method === 'PATCH') {
      const user = extractUser(request);
      if (!user) {
        return new Response(
          JSON.stringify({ success: false, error: '未登录或 Token 无效' }),
          { status: 401, headers: corsHeaders }
        );
      }
      if (!user.isAdmin) {
        return new Response(
          JSON.stringify({ success: false, error: '无权限' }),
          { status: 403, headers: corsHeaders }
        );
      }

      try {
        const id = path.split('/').pop();
        const body = await request.json();
        const isTop = !!body.is_top;

        await fetch(`${supabaseUrl}/comments?id=eq.${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({ is_top: isTop }),
        });

        return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
      } catch (e) {
        return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: corsHeaders });
      }
    }

    return new Response(JSON.stringify({ error: 'Not Found' }), { status: 404, headers: corsHeaders });
  },
};
