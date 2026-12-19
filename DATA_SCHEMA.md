# 단원 추가

1. data/units.json 배열 끝에 아래 형태의 객체를 추가합니다. unit은 고유한 양의 정수입니다. chapters의 키와 표시 순서를 유지합니다.

```json
{"unit":3,"file":"unit03.json","chapters":{"ch-a":"Daily life · 일상"}}
```

2. data/unit03.json에 다음 형태의 배열을 UTF-8로 저장합니다. 예시는 형식 설명용입니다.

```json
[{"id":"u3-001","unit":3,"chapter":"ch-a","word":"rest","pronunciation":"레스트","meaning":"쉬다","partOfSpeech":"동사","example":"I rest.","exampleTranslation":null,"grammarAnalysis":"<span class=\"unit role-S\"><span class=\"unit-text\">I</span><span class=\"unit-label\">S</span></span> <span class=\"unit role-V\"><span class=\"unit-text\">rest.</span><span class=\"unit-label\">V</span></span>"}]
```

3. id는 전체에서 고유한 영숫자와 하이픈 조합입니다. 한 번 발급한 뒤 정렬과 무관하게 고정합니다. chapter는 메타데이터 키를 사용합니다. exampleTranslation은 검증한 문자열 또는 null, priority는 선택 정수입니다. grammarAnalysis에는 검토한 span 마크업만 허용합니다. class, title, aria-label, aria-hidden만 사용합니다. adj-word는 품사 표시입니다. 원본의 IO 뒤 O는 화면에서 DO로 표시합니다.
4. node tests/check.mjs와 node tests/offline.mjs 실행 후 단원 선택, 두 방향 시험, 인쇄를 확인합니다.
