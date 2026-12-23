import type { NextConfig } from 'next';

// GitHub Pages는 https://아이디.github.io/저장소이름/ 아래에서 열린다.
// 배포 때는 workflow가 NEXT_PUBLIC_BASE_PATH=/저장소이름 을 넣어 주고,
// 내 PC(npm run dev)에서는 비어 있어 http://localhost:3000/ 에서 열린다.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig: NextConfig = {
  output: 'export', // 정적 HTML로 내보내기 (out 폴더) → GitHub Pages에 그대로 올림
  trailingSlash: true, // /learn/ 처럼 끝에 / 가 붙은 주소
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
