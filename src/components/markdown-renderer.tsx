import React from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const theme = useTheme();

  if (!content) return null;

  // Split by line to parse basic headings, lists, bold text, and horizontal rules
  const lines = content.split('\n');

  const renderedElements = lines.map((line, index) => {
    const trimmedLine = line.trim();

    // 1. Horizontal Rule
    if (trimmedLine === '---' || trimmedLine === '***') {
      return (
        <ThemedView
          key={index}
          style={[styles.hr, { backgroundColor: theme.backgroundSelected }]}
        />
      );
    }

    // 2. Heading 1 (e.g., # Header)
    if (trimmedLine.startsWith('# ')) {
      return (
        <ThemedText key={index} type="title" style={styles.h1}>
          {trimmedLine.replace('# ', '')}
        </ThemedText>
      );
    }

    // 3. Heading 2 (e.g., ## Header)
    if (trimmedLine.startsWith('## ')) {
      return (
        <ThemedText key={index} type="subtitle" style={styles.h2}>
          {trimmedLine.replace('## ', '')}
        </ThemedText>
      );
    }

    // 4. Heading 3 (e.g., ### Header)
    if (trimmedLine.startsWith('### ')) {
      return (
        <ThemedText key={index} type="smallBold" style={styles.h3}>
          {trimmedLine.replace('### ', '')}
        </ThemedText>
      );
    }

    // 5. Bullet List Item (e.g., * Item or - Item)
    if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      const cleanText = trimmedLine.substring(2);
      return (
        <ThemedView key={index} style={styles.listItem}>
          <ThemedText style={{ color: theme.text }}>•</ThemedText>
          <ThemedText style={styles.listText}>{parseBoldText(cleanText, theme)}</ThemedText>
        </ThemedView>
      );
    }

    // 6. Numbered List Item (e.g., 1. Item)
    const numberedMatch = trimmedLine.match(/^(\d+)\.\s(.*)/);
    if (numberedMatch) {
      const num = numberedMatch[1];
      const cleanText = numberedMatch[2];
      return (
        <ThemedView key={index} style={styles.listItem}>
          <ThemedText style={styles.listNum}>{num}.</ThemedText>
          <ThemedText style={styles.listText}>{parseBoldText(cleanText, theme)}</ThemedText>
        </ThemedView>
      );
    }

    // 7. Regular paragraph text (can contain bold/italic markers)
    if (trimmedLine === '') {
      return <ThemedView key={index} style={styles.space} />;
    }

    return (
      <ThemedText key={index} style={styles.paragraph}>
        {parseBoldText(trimmedLine, theme)}
      </ThemedText>
    );
  });

  return <ThemedView style={styles.container}>{renderedElements}</ThemedView>;
}

// Simple helper to parse bold text **like this** and style it dynamically
function parseBoldText(text: string, theme: any) {
  const parts = text.split('**');
  if (parts.length <= 1) {
    return text;
  }

  return parts.map((part, index) => {
    // Every odd index was surrounded by **
    const isBold = index % 2 === 1;
    if (isBold) {
      return (
        <ThemedText key={index} type="smallBold" style={{ fontWeight: 'bold', color: theme.text }}>
          {part}
        </ThemedText>
      );
    }
    return part;
  });
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  hr: {
    height: 1,
    marginVertical: Spacing.three,
  },
  h1: {
    fontSize: 22,
    marginTop: Spacing.four,
    marginBottom: Spacing.two,
  },
  h2: {
    fontSize: 18,
    marginTop: Spacing.three,
    marginBottom: Spacing.two,
  },
  h3: {
    fontSize: 14,
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: Spacing.two,
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  listNum: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  space: {
    height: Spacing.one,
  },
});
