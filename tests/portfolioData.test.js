import { describe, expect, it } from "vitest";
import { portfolioData } from "../src/portfolioData.js";

describe("portfolio content model", () => {
  it("contains the five requested portfolio sections", () => {
    expect(portfolioData.sections).toEqual([
      "hero",
      "profile",
      "projects",
      "strengths",
      "contact",
    ]);
  });

  it("uses resume-specific projects instead of generic filler", () => {
    expect(portfolioData.projects.map((project) => project.title)).toEqual([
      "AI 视觉与视频内容制作",
      "工作流展示",
      "自媒体账号运营",
    ]);
  });

  it("keeps confirmed contact details and unavailable details honest", () => {
    expect(portfolioData.contact.email).toBe("h1979401022@163.com");
    expect(portfolioData.education.school).toBe("学校名称待补充");
  });
});
