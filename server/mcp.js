/**
 * Placeholder for the LinkedIn and X/Twitter MCP integrations.
 *
 * Later: connect an MCP client (e.g. @modelcontextprotocol/sdk Client) to each server,
 * then call its publish tool here. The rest of the app already calls
 * POST /api/publish/:platform with { content }, so only this file needs to change.
 */
export const MCP_SERVERS = {
  linkedin: { name: 'LinkedIn MCP', connected: false, tool: 'create_post' },
  twitter: { name: 'X/Twitter MCP', connected: false, tool: 'post_tweet' },
};

export async function publish(platform, content) {
  const server = MCP_SERVERS[platform];
  if (!server) throw Object.assign(new Error(`Unknown platform: ${platform}`), { status: 404 });

  // TODO: replace with a real MCP tool call, e.g.
  //   const client = await getMcpClient(platform);
  //   return client.callTool({ name: server.tool, arguments: { text: content } });
  return {
    status: 'placeholder',
    platform,
    message: `${server.name} is not connected yet. Nothing was posted.`,
    preview: content,
  };
}
