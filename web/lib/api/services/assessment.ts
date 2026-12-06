import { SafetyService } from './safety.ts';

export class AssessmentService {
  private safetyService = new SafetyService();

  async submitAssessment(data: { taskDescription: string; userId?: string }) {
    const result = await this.safetyService.evaluate(data.taskDescription);
    return {
      id: `assessment-${Date.now()}`,
      ...data,
      ...result,
      createdAt: new Date().toISOString()
    };
  }
}
