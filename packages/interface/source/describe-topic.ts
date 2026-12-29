import type { ReportTopicGroup } from '@volt/world';

type TopicTexts = ReadonlyMap<string, string>;

const readKey = (name: string): string => name.replaceAll('_', ' ');

export const describeTopicGroup = (name: string, texts: TopicTexts): string =>
  texts.get(`help.cfh.reason.${name}`) ?? readKey(name);

export const describeTopic = (topicId: number, groups: readonly ReportTopicGroup[], texts: TopicTexts): string => {
  const topic = groups.flatMap(({ topics }) => topics).find(({ id }) => id === topicId);
  return texts.get(`help.cfh.topic.${topicId}`) ?? readKey(topic?.name ?? 'Unknown topic');
};
