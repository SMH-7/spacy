export interface LinkTemplates {
  ticket?: string;
  pipeline?: string;
}

export class LinkGenerator {
  generateTicketLink(ticketId: string, templates?: LinkTemplates): string | null {
    if (!ticketId?.trim()) return null;
    
    const cleanTicketId = ticketId.trim();
    
    // If project has custom template
    if (templates?.ticket) {
      return templates.ticket.replace('{id}', cleanTicketId);
    }
    
    // Smart defaults based on pattern
    if (cleanTicketId.match(/^[A-Z]+-\d+$/i)) {
      // Looks like JIRA (ABC-123)
      return `https://yourcompany.atlassian.net/browse/${cleanTicketId}`;
    }
    
    if (cleanTicketId.startsWith('#')) {
      // Looks like GitHub/Azure DevOps (#123)
      return `https://github.com/yourcompany/project/issues/${cleanTicketId.slice(1)}`;
    }
    
    if (cleanTicketId.match(/^\d+$/)) {
      // Just a number (123) - assume it's a work item
      return `https://dev.azure.com/yourcompany/project/_workitems/edit/${cleanTicketId}`;
    }
    
    // No pattern match - return null, will display as plain text
    return null;
  }

  generatePipelineLink(pipelineId: string, templates?: LinkTemplates): string | null {
    if (!pipelineId?.trim()) return null;
    
    const cleanPipelineId = pipelineId.trim();
    
    // If project has custom template
    if (templates?.pipeline) {
      return templates.pipeline.replace('{id}', cleanPipelineId);
    }
    
    // If it's already a URL, return as-is
    if (cleanPipelineId.startsWith('http')) {
      return cleanPipelineId;
    }
    
    // Default Jenkins pattern
    return `https://jenkins.company.com/job/${cleanPipelineId}`;
  }
}

export const linkGenerator = new LinkGenerator();
