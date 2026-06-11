export type ResumeUploadResponse = {
  resume_id: string
  filename: string
  created_at: string
  resume_text: string
  skills: string[]
}

export type JobSubmitResponse = {
  resume_id: string
  resume_text: string
  extracted_skills: string[]
  job_description: string
  required_skills: string[]
  ats: {
    score: number
    matched_skills: string[]
    missing_skills: string[]
    extra_skills: string[]
    counts?: Record<string, number>
  }
  suggestions: string[]
}

export type AtsMatch = {
  score: number
  matched_skills: string[]
  missing_skills: string[]
  extra_skills: string[]
  counts?: Record<string, number>
}

export type AnalysisData = {
  resume: {
    resume_id: string
    filename?: string
    resume_text: string
    skills: string[]
  }
  job: {
    job_description: string
    required_skills: string[]
  }
  ats: AtsMatch
  suggestions: string[]
}
