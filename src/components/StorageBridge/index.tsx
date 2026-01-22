import { useState } from 'react'
import {
  Flex,
  Box,
  Button,
  IconButton,
  Text,
  TextField
} from '@radix-ui/themes'
import {
  TriangleRightIcon,
  TriangleDownIcon,
  MagnifyingGlassIcon,
} from '@radix-ui/react-icons'

import { copyLocalStorage, pasteLocalStorage } from '../../popup/utils'
import './index.css'

export default function StorageBridge() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const [keys, setKeys] = useState<string[]>([])
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set())
  const [showSearch, setShowSearch] = useState<boolean>(false)
  const [searchValue, setSearchValue] = useState('')

  const displayKeys = searchValue
  ? keys.filter(key =>
      key.toLowerCase().includes(searchValue.toLowerCase())
    )
  : keys

  const handleCopy = async () => {
    setLoading(true);
    try {
      const data = await copyLocalStorage();
      const keyList = Object.keys(data);
      setKeys(keyList);
      setSelectedKeys(new Set([]));
      setOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    setLoading(true);
    try {
      const result: { localStorageBackup?: Record<string, string> } = await chrome?.storage?.local.get(['localStorageBackup']);
      const dataFromStorage = result.localStorageBackup || {};

      if (Object.keys(dataFromStorage).length > 0) {
        const keysToPaste = selectedKeys.size > 0 ?
          Array.from(selectedKeys).reduce((acc: Record<string, string>, key) => {
            if (dataFromStorage[key] !== undefined) {
              acc[key] = dataFromStorage[key];
            }
            return acc;
          }, {} as Record<string, string>) :
          dataFromStorage;

        await pasteLocalStorage(keysToPaste);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleKey = (key: string) => {
    setSelectedKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  return (
    <Box className="storage-panel">
      {/* ===== Header ===== */}
      <Flex align="center" justify="between" className="panel-header">
        <IconButton
          size="1"
          variant="ghost"
          onClick={() => {
            setOpen(v => !v)
            setShowSearch(false)
          }}
        >
          {open ? <TriangleDownIcon /> : <TriangleRightIcon />}
        </IconButton>

        <Text size="2" weight="medium">
          StorageBridge
        </Text>

        <IconButton size="1" variant="ghost" onClick={() => setShowSearch(v => !v)}>
          <MagnifyingGlassIcon />
        </IconButton>
      </Flex>

      {/* ===== Body ===== */}
      <Flex gap="2" className="panel-main">
        <Button size="2" variant="soft" onClick={handleCopy} style={{ flex: 1 }} disabled={loading}>
          {loading ? '处理中...' : '复制'}
        </Button>

        <Button
          size="2"
          variant="soft"
          onClick={handlePaste}
          style={{ flex: 1 }}
          disabled={loading}
        >
          {loading ? '处理中...' : '粘贴'}
        </Button>
      </Flex>

      <Flex gap="2" className={`panel-search ${showSearch ? 'search' : ''}`}>
        <TextField.Root placeholder="搜索key" size='2' style={{width: '100%'}} onChange={e => setSearchValue(e.target.value)}>
          <TextField.Slot>
            <MagnifyingGlassIcon height="16" width="16" />
          </TextField.Slot>
        </TextField.Root>
      </Flex>

      {/* ===== Expand ===== */}

      <Box className={`panel-footer ${open ? 'open' : ''}`}>
        {displayKeys.length ? (
          <Flex direction="column" gap="2">
            {displayKeys.map(key => (
              <Flex
                key={key}
                align="center"
                gap="2"
                style={{ minWidth: 0 }}
              >
                <input
                  type="checkbox"
                  checked={selectedKeys.has(key)}
                  onChange={() => toggleKey(key)}
                />

                <Text
                  size="1"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={key}
                >
                  {key}
                </Text>
              </Flex>
            ))}
          </Flex>
        ) : (
          <Flex
            align="center"
            justify="center"
            style={{ height: '100%' }}
          >
            <Text size="1" color="gray">
               {searchValue ? 'No match' : 'No data'}
            </Text>
          </Flex>
        )}
      </Box>

    </Box>
  )
}