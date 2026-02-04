import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import { Drawer, IconButton, InputAdornment, Pagination, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import AddPostToCollectionCard from '../../components/cards/AddPostToCollectionCard';
import { GetPaginatedPayload, Paginated } from '../../interfaces/pagination';
import { apiService } from '../../services/api';
import { PostResponseDto } from '../../services/api/posts';
interface Props {
  postIdsInCollection: string[];
  onPostAdd: (post: PostResponseDto) => void;
  visible: boolean;
  onClose: () => void;
}

export function CollectionAddPostContainer(props: Props) {
  const [postsLoading, setPostsLoading] = useState(false);
  const [availablePosts, setAvailablePosts] = useState<PostResponseDto[]>([]);

  const [postPagination, setPostPagination] = useState<GetPaginatedPayload>({
    page: 1,
    take: 10,
    order: 'ASC',
    orderBy: 'createdAt',
  });
  const [paginationMeta, setPaginationMeta] = useState<Paginated<PostResponseDto>['meta']>({
    page: 1,
    take: 1,
    itemCount: 1,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });

  useEffect(() => {
    const fetchPosts = async () => {
      setPostsLoading(true);
      const posts = await apiService.post.getAllSelf(postPagination);
      setAvailablePosts(posts.data.filter(post => post.status === 'published'));
      setPaginationMeta(posts.meta);
      setPostsLoading(false);
    };

    fetchPosts();
  }, [postPagination]);

  return (
    <Drawer
      open={props.visible}
      onClose={props.onClose}
      anchor="right"
      sx={{
        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: '560px' },
      }}>
      {postsLoading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Stack padding="16px" gap="16px">
          <Stack direction="row" justifyContent="flex-end">
            <IconButton>
              <CloseIcon></CloseIcon>
            </IconButton>
          </Stack>
          <Typography variant="h5" marginBottom="16px">
            Beiträge hinzufügen
          </Typography>
          <Stack direction="row" justifyContent="space-between" alignItems="center" gap="16px">
            <TextField
              sx={{
                flex: 1,
              }}
              variant="outlined"
              placeholder="Suchen"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <IconButton>
              <FilterListIcon></FilterListIcon>
            </IconButton>
          </Stack>
          <Stack gap="20px">
            {availablePosts.map((post, index) => {
              return (
                <AddPostToCollectionCard
                  key={index}
                  onAdd={() => {
                    if (props.postIdsInCollection.some(id => id === post.id)) {
                      return;
                    }
                    props.onPostAdd(post);
                  }}
                  onPreview={() => console.log('preview')}
                  title={post.title}
                  subheader={post.subheader}
                  image={post.image}
                  tags={post.tags}
                  disabled={props.postIdsInCollection.some(id => id === post.id)}></AddPostToCollectionCard>
              );
            })}
          </Stack>

          <Pagination
            count={paginationMeta.pageCount}
            page={paginationMeta.page}
            onChange={(_, v) => {
              setPostPagination({
                ...postPagination,
                page: v,
              });
            }}
          />
        </Stack>
      )}
    </Drawer>
  );
}
