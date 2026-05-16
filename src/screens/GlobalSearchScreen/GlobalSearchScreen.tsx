import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, ProgressBar } from 'react-native-paper';

import {
  EmptyView,
  SafeAreaView,
  SearchbarV2,
  SelectableChip,
} from '@components/index';
import GlobalSearchResultsList from './components/GlobalSearchResultsList';

import { useSearch } from '@hooks';
import { useSavedSearches, useTheme } from '@hooks/persisted';

import { getString } from '@strings/translations';
import { useGlobalSearch } from './hooks/useGlobalSearch';

interface Props {
  route?: {
    params?: {
      searchText?: string;
    };
  };
}

const GlobalSearchScreen = (props: Props) => {
  const theme = useTheme();
  const { searchText, setSearchText, clearSearchbar } = useSearch(
    props?.route?.params?.searchText,
    false,
  );
  const onChangeText = (text: string) => setSearchText(text);

  const [hasResultsOnly, setHasResultsOnly] = useState(false);
  const { savedSearches, addSearch, removeSearch } = useSavedSearches();

  const { searchResults, progress } = useGlobalSearch({
    defaultSearchText: searchText,
    hasResultsOnly,
  });

  const trimmedSearch = searchText.trim();
  const canSaveCurrent =
    trimmedSearch.length > 0 && !savedSearches.includes(trimmedSearch);

  return (
    <SafeAreaView>
      <SearchbarV2
        searchText={searchText}
        placeholder={getString('browseScreen.globalSearch')}
        leftIcon="magnify"
        onChangeText={onChangeText}
        clearSearchbar={clearSearchbar}
        theme={theme}
      />
      {progress ? (
        <ProgressBar
          color={theme.primary}
          progress={Math.round(1000 * progress) / 1000}
        />
      ) : null}
      {progress > 0 ? (
        <View style={styles.filterContainer}>
          <SelectableChip
            label="Has results"
            selected={hasResultsOnly}
            icon="filter-variant"
            showCheckIcon={false}
            theme={theme}
            onPress={() => setHasResultsOnly(!hasResultsOnly)}
            mode="outlined"
          />
        </View>
      ) : null}
      {savedSearches.length > 0 || canSaveCurrent ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.savedContainer}
        >
          {canSaveCurrent ? (
            <Chip
              icon="bookmark-plus-outline"
              mode="outlined"
              onPress={() => addSearch(trimmedSearch)}
              style={styles.savedChip}
              theme={{ colors: theme }}
            >
              {getString('globalSearch.saveSearch')}
            </Chip>
          ) : null}
          {savedSearches.map(term => (
            <Chip
              key={term}
              icon="bookmark"
              onPress={() => setSearchText(term)}
              onClose={() => removeSearch(term)}
              style={styles.savedChip}
              theme={{ colors: theme }}
            >
              {term}
            </Chip>
          ))}
        </ScrollView>
      ) : null}
      <GlobalSearchResultsList
        searchResults={searchResults}
        ListEmptyComponent={
          <EmptyView
            icon="__φ(．．)"
            description={`${getString('globalSearch.searchIn')} ${getString(
              'globalSearch.allSources',
            )}`}
            theme={theme}
          />
        }
      />
    </SafeAreaView>
  );
};

export default GlobalSearchScreen;

const styles = StyleSheet.create({
  filterContainer: {
    paddingHorizontal: 8,
    paddingTop: 16,
    flexDirection: 'row',
  },
  savedContainer: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 6,
    alignItems: 'center',
  },
  savedChip: {
    marginEnd: 6,
  },
});
