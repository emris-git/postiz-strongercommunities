import { Metadata } from 'next';
import { Agent } from '@gitroom/frontend/components/agents/agent';
import { AgentChat } from '@gitroom/frontend/components/agents/agent.chat';
import { brand } from '@gitroom/helpers/branding/branding';
export const metadata: Metadata = {
  title: `${brand.name} - Agent`,
  description: '',
};
export default async function Page() {
  return <AgentChat />;
}
