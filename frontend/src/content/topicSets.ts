/**
 * How topics are grouped on the Topicí page (from COURSE_DESIGN.md).
 * Topic names and descriptions come from the course content; this only says
 * which set each topic id belongs to. Topics not listed here (for example new
 * ones added in the admin) appear under OTHER_SET_TITLE.
 */
export interface TopicSetDefinition {
  title: string;
  english: string;
  topicIds: number[];
}

export const topicSets: TopicSetDefinition[] = [
  { title: 'Bunús', english: 'Foundations', topicIds: [1, 2, 3, 4] },
  { title: 'Croí-abairtí', english: 'Core patterns', topicIds: [5, 6, 7, 8, 9] },
  { title: 'Gníomhartha', english: 'High-frequency verbs', topicIds: [10, 11, 12] },
  { title: 'Saol laethúil', english: 'Daily life', topicIds: [13, 14, 15, 16, 17] },
  { title: 'Am agus scéalta', english: 'Time and narrative basics', topicIds: [18, 19, 20] },
];

export const OTHER_SET = { title: 'Topicí eile', english: 'More topics' };
